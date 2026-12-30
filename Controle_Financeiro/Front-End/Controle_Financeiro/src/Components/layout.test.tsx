import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createPortal } from "react-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getUsuarioLogado } from "../Services/UsuarioService";
import { buscarCommitDaApi } from "../Services/VersaoService";
import { chavesGuardadas, entrarComDadosGuardados } from "../test/sessao";
import { useSlotCabecalhoResumo } from "../Utils/useSlotCabecalhoResumo";
import Layout from "./layout";

vi.mock("../Services/VersaoService", () => ({ buscarCommitDaApi: vi.fn() }));
vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn(), salvarTema: vi.fn() }));

// A API só informa a versão ao dono; para as outras contas responde 404.
beforeEach(() => {
  vi.mocked(buscarCommitDaApi).mockReset().mockRejectedValue(new Error("404"));
  vi.mocked(getUsuarioLogado).mockReset().mockResolvedValue({ id: 1, nome: "Ana", dataNascimento: "1996-01-01", email: "ana@teste.com", emailConfirmado: true });
});

function renderizar(rota = "/perfil") {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<ResumoTeste />} />
          <Route path="perfil" element={<p>Tela de Perfil</p>} />
          <Route path="cartao" element={<p>Tela de Cartões</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

function ResumoTeste() {
  const slot = useSlotCabecalhoResumo();

  return (
    <>
      <p>Tela do Resumo</p>
      {slot && createPortal(
        <div>
          <div role="tablist" aria-label="Abas do Resumo">
            <button role="tab" aria-selected="true">Visão geral</button>
          </div>
          <button>Filtro de período</button>
        </div>,
        slot,
      )}
    </>
  );
}

describe("Layout", () => {
  it("o rodapé leva à política de privacidade", () => {
    renderizar();

    expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: "Política de privacidade" })).toHaveAttribute("href", "/privacidade");
  });

  it("abre no tema salvo na conta", async () => {
    vi.mocked(getUsuarioLogado).mockResolvedValue({ id: 1, nome: "Ana", dataNascimento: "1996-01-01", email: "ana@teste.com", emailConfirmado: true, tema: "escuro" });

    renderizar();

    expect(await screen.findByRole("button", { name: "Usar modo claro" })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("data-tema", "escuro");
  });

  it("o primeiro Tab chega em Pular para o conteúdo, que aponta para o conteúdo", async () => {
    renderizar();

    await userEvent.tab();

    const atalho = screen.getByRole("link", { name: "Pular para o conteúdo" });
    expect(atalho).toHaveFocus();
    expect(atalho).toHaveAttribute("href", "#conteudo");
    expect(screen.getByRole("main")).toHaveAttribute("id", "conteudo");
    expect(screen.getByRole("main")).toHaveAttribute("tabindex", "-1");
  });

  it("o rodapé é branco, para dar leitura sobre as ondas", () => {
    renderizar();
    expect(screen.getByRole("contentinfo")).toHaveClass("text-white");
  });

  it("mostra Octapod no cabeçalho e no rodapé, sem o nome antigo", () => {
    renderizar();

    expect(within(screen.getByRole("banner")).getByRole("img", { name: "Octapod" })).toBeInTheDocument();
    expect(within(screen.getByRole("contentinfo")).getByText("Octapod")).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Controle Financeiro/i);
  });

  it("usa fundo oceano nas telas e mantém o cabeçalho em abismo", () => {
    const { container } = renderizar();

    expect(container.firstElementChild).toHaveClass("bg-oceano");
    expect(screen.getByRole("banner")).toHaveClass("bg-abismo");
    expect(screen.queryByTestId("cabecalho-integrado")).not.toBeInTheDocument();
  });

  it("integra as abas e filtros no cabeçalho do Resumo", async () => {
    renderizar("/");

    const cabecalho = await screen.findByTestId("cabecalho-integrado");
    expect(cabecalho).toHaveClass("grid", "2xl:flex");
    expect(within(cabecalho).getByRole("img", { name: "Octapod" })).toBeInTheDocument();
    expect(within(cabecalho).getByRole("tablist", { name: "Abas do Resumo" })).toBeInTheDocument();
    expect(within(cabecalho).getByRole("button", { name: "Filtro de período" })).toBeInTheDocument();
    expect(within(cabecalho).getByRole("link", { name: "Perfil" })).toBeInTheDocument();
    expect(document.getElementById("cabecalho-resumo-slot")).toHaveClass("min-w-0");
    expect(screen.getAllByRole("banner")).toHaveLength(1);
  });

  it("leva ao Resumo ao clicar no logo", async () => {
    renderizar();

    await userEvent.click(screen.getByRole("link", { name: "Octapod" }));

    expect(screen.getByText("Tela do Resumo")).toBeInTheDocument();
  });

  it("mostra no menu do computador só Perfil e Sair, sem Versão, Resumo, Transações, Cartões e Categorias", () => {
    renderizar();

    const banner = screen.getByRole("banner");
    expect(within(banner).getByRole("link", { name: "Perfil" })).toHaveAttribute("href", "/perfil");
    expect(within(banner).getByRole("button", { name: "Sair" })).toBeInTheDocument();
    for (const nome of ["Versão", "Resumo", "Transações", "Cartões", "Categorias"]) {
      expect(within(banner).queryByRole("link", { name: nome })).not.toBeInTheDocument();
    }
  });

  it("tem no menu do celular os mesmos destinos do menu do computador", async () => {
    renderizar();

    // Área de toque de 40px no botão do menu do celular.
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveClass("alvo-toque");
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(screen.getByRole("button", { name: "Fechar menu" })).toHaveAttribute("aria-expanded", "true");
    const menu = screen.getByTestId("menu-mobile");

    expect(within(menu).getAllByRole("link").map((link) => link.textContent)).toEqual(["Perfil"]);
    expect(within(menu).getByRole("button", { name: "Sair" })).toBeInTheDocument();
  });

  it("abre o perfil pelo menu do celular", async () => {
    renderizar("/");

    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    await userEvent.click(within(screen.getByTestId("menu-mobile")).getByRole("link", { name: "Perfil" }));

    expect(screen.getByText("Tela de Perfil")).toBeInTheDocument();
  });

  it("para o dono, mostra Versão à esquerda de Perfil, no computador e no celular", async () => {
    vi.mocked(buscarCommitDaApi).mockResolvedValue("abc");
    renderizar();

    const versao = await screen.findByRole("link", { name: "Versão" });
    expect(versao).toHaveAttribute("href", "/versao");
    expect(versao.nextElementSibling).toBe(screen.getByRole("link", { name: "Perfil" }));

    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    const menu = screen.getByTestId("menu-mobile");
    expect(within(menu).getAllByRole("link").map((link) => link.textContent)).toEqual(["Versão", "Perfil"]);
  });

  it("Sair apaga o login e os últimos dados guardados", async () => {
    // O jsdom não troca de página e avisa no console.
    const noConsole = vi.spyOn(console, "error").mockImplementation(() => {});
    entrarComDadosGuardados();
    renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Sair" }));

    expect(localStorage.getItem("token")).toBeNull();
    expect(chavesGuardadas()).toEqual([]);
    noConsole.mockRestore();
  });

  it("troca entre o modo claro e o escuro sem abrir o menu do celular", async () => {
    renderizar();
    const banner = screen.getByRole("banner");

    await userEvent.click(within(banner).getByRole("button", { name: "Usar modo escuro" }));

    expect(document.documentElement).toHaveAttribute("data-tema", "escuro");
    expect(within(banner).getByRole("button", { name: "Usar modo claro" })).toBeInTheDocument();
    expect(screen.queryByTestId("menu-mobile")).not.toBeInTheDocument();
  });

  it("consulta a API uma vez só ao trocar de tela", async () => {
    vi.mocked(buscarCommitDaApi).mockResolvedValue("abc");
    renderizar();
    await screen.findByRole("link", { name: "Versão" });

    await userEvent.click(screen.getByRole("link", { name: "Octapod" }));

    expect(screen.getByText("Tela do Resumo")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Versão" })).toBeInTheDocument();
    expect(buscarCommitDaApi).toHaveBeenCalledOnce();
  });
});
