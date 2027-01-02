import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getUsuarioLogado } from "../Services/UsuarioService";
import { buscarCommitDaApi } from "../Services/VersaoService";
import { chavesGuardadas, entrarComDadosGuardados } from "../test/sessao";
import { simularCelular } from "../test/tela";
import Layout from "./layout";
import { NoCabecalho } from "./LugarNoCabecalho";

vi.mock("../Services/VersaoService", () => ({ buscarCommitDaApi: vi.fn() }));
vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn(), salvarTema: vi.fn() }));

// A API só informa a versão ao dono; para as outras contas responde 404.
beforeEach(() => {
  vi.mocked(buscarCommitDaApi).mockReset().mockRejectedValue(new Error("404"));
  vi.mocked(getUsuarioLogado).mockReset().mockResolvedValue({ id: 1, nome: "Ana", dataNascimento: "1996-01-01", email: "ana@teste.com", emailConfirmado: true });
});

afterEach(() => vi.unstubAllGlobals());

function renderizar(rota = "/perfil") {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={
              <>
                <NoCabecalho>
                  <div>Barra da tela</div>
                </NoCabecalho>
                <p>Tela do Resumo</p>
              </>
            }
          />
          <Route path="perfil" element={<p>Tela de Perfil</p>} />
          <Route path="cartao" element={<p>Tela de Cartões</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("Layout", () => {
  it("o rodapé leva ao contato e à política de privacidade", () => {
    renderizar();

    expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: "Contato" })).toHaveAttribute("href", "/contato");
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

  it("o botão da conta mostra as iniciais e abre Perfil e Sair, sem Versão nem as abas do Resumo", async () => {
    vi.mocked(getUsuarioLogado).mockResolvedValue({ id: 1, nome: "Ana Maria Souza", dataNascimento: null, email: "ana@teste.com", emailConfirmado: true });
    renderizar("/");

    const conta = screen.getByRole("button", { name: "Sua conta" });
    expect(await within(conta).findByText("AS")).toBeInTheDocument();
    expect(conta).toHaveClass("alvo-toque");
    expect(screen.queryByRole("link", { name: "Perfil" })).not.toBeInTheDocument();

    await userEvent.click(conta);
    const itens = within(screen.getByRole("banner")).getAllByRole("listitem");
    expect(itens.map((item) => item.textContent)).toEqual(["Perfil", "Contato", "Sair"]);

    await userEvent.click(screen.getByRole("link", { name: "Perfil" }));
    expect(screen.getByText("Tela de Perfil")).toBeInTheDocument();
  });

  it("se o nome não carregar, o botão da conta mostra um desenho e o menu continua funcionando", async () => {
    vi.mocked(getUsuarioLogado).mockRejectedValue(new Error("fora do ar"));
    renderizar();

    const conta = screen.getByRole("button", { name: "Sua conta" });
    expect(conta.querySelector("svg")).toBeInTheDocument();
    await userEvent.click(conta);
    expect(screen.getByRole("button", { name: "Sair" })).toBeInTheDocument();
  });

  it("para o dono, mostra Usuários e Versão antes de Sair", async () => {
    vi.mocked(buscarCommitDaApi).mockResolvedValue("abc");
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: "Sua conta" }));

    expect(await screen.findByRole("link", { name: "Versão" })).toHaveAttribute("href", "/versao");
    expect(screen.getByRole("link", { name: "Usuários" })).toHaveAttribute("href", "/usuarios");
    expect(within(screen.getByRole("banner")).getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Perfil", "Contato", "Usuários", "Versão", "Sair"]);
  });

  it("o olhinho fica no cabeçalho de todas as telas, à esquerda do botão de tema", () => {
    renderizar();
    const olho = within(screen.getByRole("banner")).getByRole("button", { name: "Esconder valores" });
    expect(olho.nextElementSibling).toBe(screen.getByRole("button", { name: "Usar modo escuro" }));
  });

  it("o conteúdo fica numa folha só, entre o topo e o rodapé azuis", () => {
    renderizar();
    expect(screen.getByRole("main")).toHaveClass("bg-superficie");
    expect(screen.getByRole("main").parentElement).toHaveClass("bg-oceano");
    expect(screen.getByRole("banner")).toHaveClass("bg-abismo");
    expect(screen.getByRole("contentinfo")).toHaveClass("text-white");
  });

  it("Sair apaga o login e os últimos dados guardados", async () => {
    // O jsdom não troca de página e avisa no console.
    const noConsole = vi.spyOn(console, "error").mockImplementation(() => {});
    entrarComDadosGuardados();
    renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Sua conta" }));
    await userEvent.click(screen.getByRole("button", { name: "Sair" }));

    expect(localStorage.getItem("token")).toBeNull();
    expect(chavesGuardadas()).toEqual([]);
    noConsole.mockRestore();
  });

  it("troca entre o modo claro e o escuro sem abrir o menu da conta", async () => {
    renderizar();
    const banner = screen.getByRole("banner");

    await userEvent.click(within(banner).getByRole("button", { name: "Usar modo escuro" }));

    expect(document.documentElement).toHaveAttribute("data-tema", "escuro");
    expect(within(banner).getByRole("button", { name: "Usar modo claro" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sua conta" })).toHaveAttribute("aria-expanded", "false");
  });

  it("consulta a API uma vez só ao trocar de tela", async () => {
    vi.mocked(buscarCommitDaApi).mockResolvedValue("abc");
    renderizar();
    await waitFor(() => expect(buscarCommitDaApi).toHaveBeenCalled());

    await userEvent.click(screen.getByRole("link", { name: "Octapod" }));
    await userEvent.click(screen.getByRole("button", { name: "Sua conta" }));

    expect(screen.getByText("Tela do Resumo")).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "Versão" })).toBeInTheDocument();
    expect(buscarCommitDaApi).toHaveBeenCalledOnce();
  });

  it("o Resumo põe a barra dele dentro do cabeçalho, entre o logo e o menu", () => {
    renderizar("/");

    const cabecalho = screen.getByRole("banner");
    const lugar = screen.getByTestId("lugar-da-barra");
    expect(within(cabecalho).getByText("Barra da tela")).toBeInTheDocument();
    expect(lugar).toHaveTextContent("Barra da tela");
    expect(screen.getByRole("main")).toHaveTextContent("Tela do Resumo");
    expect(screen.getByRole("main")).not.toHaveTextContent("Barra da tela");
    // Numa linha só a partir de 1280px; abaixo, a barra vai para a linha de baixo do logo e do menu.
    expect(lugar).toHaveClass("order-3", "basis-full", "xl:order-2", "xl:flex-1");
    // Abaixo de 1280px, o cabeçalho rola junto com a página.
    expect(cabecalho).toHaveClass("relative", "xl:sticky");
    expect(within(cabecalho).queryByRole("navigation", { name: "Seções do resumo" })).not.toBeInTheDocument();
  });

  it("fora do Resumo, o cabeçalho tem links para as cinco abas, nenhum marcado", async () => {
    renderizar();

    const abas = within(within(screen.getByRole("banner")).getByRole("navigation", { name: "Seções do resumo" }));
    expect(abas.getAllByRole("link").map((aba) => aba.textContent)).toEqual(["Visão geral", "Transações", "Cartões", "Análise", "Investimentos"]);
    expect(abas.queryByRole("link", { current: "page" })).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Menu principal" })).not.toBeInTheDocument();
    // O logo leva a "/"; dois links vizinhos com o mesmo endereço são um alerta do WAVE.
    expect(abas.getByRole("link", { name: "Visão geral" })).toHaveAttribute("href", "/?aba=visao-geral");

    await userEvent.click(abas.getByRole("link", { name: "Cartões" }));
    expect(screen.getByText("Tela do Resumo")).toBeInTheDocument();
  });

  it("no celular, as abas saem do cabeçalho e vão para o menu de baixo, com espaço no fim da página", () => {
    simularCelular();
    const { container } = renderizar();

    expect(screen.getByTestId("lugar-da-barra")).toBeEmptyDOMElement();
    expect(screen.getByTestId("lugar-da-barra")).toHaveClass("empty:hidden");
    expect(screen.getByRole("navigation", { name: "Menu principal" })).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass("max-sm:pb-[calc(4.5rem+env(safe-area-inset-bottom))]");
  });
});
