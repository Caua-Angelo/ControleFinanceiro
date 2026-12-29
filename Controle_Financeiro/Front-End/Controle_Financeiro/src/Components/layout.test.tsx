import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getUsuarioLogado } from "../Services/UsuarioService";
import { buscarCommitDaApi } from "../Services/VersaoService";
import { chavesGuardadas, entrarComDadosGuardados } from "../test/sessao";
import Layout from "./layout";
import { NoCabecalho } from "./LugarNoCabecalho";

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
          <Route index element={<p>Tela do Resumo</p>} />
          <Route path="perfil" element={<p>Tela de Perfil</p>} />
          <Route path="cartao" element={<p>Tela de Cartões</p>} />
          <Route
            path="com-barra"
            element={
              <>
                <NoCabecalho>
                  <div data-barra-do-resumo="">Barra da tela</div>
                </NoCabecalho>
                <p>Conteúdo da tela</p>
              </>
            }
          />
        </Route>
      </Routes>
    </MemoryRouter>,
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

  it("uma tela pode pôr a barra dela dentro do cabeçalho, entre o logo e o menu", () => {
    renderizar("/com-barra");

    const cabecalho = screen.getByRole("banner");
    const lugar = screen.getByTestId("lugar-da-barra");
    expect(within(cabecalho).getByText("Barra da tela")).toBeInTheDocument();
    expect(lugar).toHaveTextContent("Barra da tela");
    expect(screen.getByRole("main")).toHaveTextContent("Conteúdo da tela");
    expect(screen.getByRole("main")).not.toHaveTextContent("Barra da tela");
    // Numa linha só a partir de 1800px; abaixo, a barra vai para a linha de baixo do logo e do menu.
    expect(lugar).toHaveClass("order-3", "basis-full", "min-[1800px]:order-2", "min-[1800px]:flex-1");
    // Com a barra, o cabeçalho rola junto com a página abaixo de 1280px.
    expect(cabecalho).toHaveClass("sticky", "max-xl:has-[[data-barra-do-resumo]]:relative");
  });

  it("sem barra, o lugar dela no cabeçalho fica vazio e escondido", () => {
    renderizar();

    expect(screen.getByTestId("lugar-da-barra")).toBeEmptyDOMElement();
    expect(screen.getByTestId("lugar-da-barra")).toHaveClass("empty:hidden");
  });
});
