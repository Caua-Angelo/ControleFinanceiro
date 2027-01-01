import { act, cleanup, render, screen } from "@testing-library/react";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
import { Outlet, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "./app";
import { api } from "./Services/ApiService";
import { entrarNaConta } from "./test/sessao";
import { definirEmailPendente } from "./Utils/emailPendente";

// Só as rotas importam aqui: o layout vira um Outlet e o Resumo mostra o endereço em que abriu.
vi.mock("./Components/layout.tsx", () => ({ default: () => <div data-testid="site"><Outlet /></div> }));
vi.mock("./Pages/index.tsx", () => ({
  default: function ResumoFalso() {
    const local = useLocation();
    return <p data-testid="resumo">{local.pathname + local.search}</p>;
  },
}));

afterEach(() => {
  act(() => toast.remove());
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
  window.history.pushState({}, "", "/");
});

describe("App: endereço antigo de transações", () => {
  it("/transacao abre a aba Transações do Resumo", async () => {
    localStorage.setItem("token", "token-de-teste");
    window.history.pushState({}, "", "/transacao");

    render(<App />);

    expect(await screen.findByTestId("resumo")).toHaveTextContent("/?aba=transacoes");
    expect(window.location.pathname + window.location.search).toBe("/?aba=transacoes");
  });

  it("/transacao?lista=parceladas mantém a lista Parceladas", async () => {
    localStorage.setItem("token", "token-de-teste");
    window.history.pushState({}, "", "/transacao?lista=parceladas");

    render(<App />);

    expect(await screen.findByTestId("resumo")).toHaveTextContent("/?aba=transacoes&lista=parceladas");
  });
});

describe("App: endereço antigo de categorias", () => {
  it("/categoria abre o Resumo", async () => {
    localStorage.setItem("token", "token-de-teste");
    window.history.pushState({}, "", "/categoria");

    render(<App />);

    expect(await screen.findByTestId("resumo")).toHaveTextContent("/");
    expect(window.location.pathname).toBe("/");
  });
});

describe("App: página Conheça", () => {
  it("/conheca abre sem login", async () => {
    window.history.pushState({}, "", "/conheca");

    render(<App />);

    expect(await screen.findByRole("heading", { level: 1, name: /Tudo do seu mês/ })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/conheca");
  });

  it("o início, sem login, continua levando ao login", async () => {
    render(<App />);

    expect(await screen.findByRole("heading", { level: 1, name: "Que bom te ver de novo" })).toBeInTheDocument();
  });
});

describe("App: página Usuários", () => {
  const abrirUsuarios = () => {
    window.history.pushState({}, "", "/usuarios");
    render(<App />);
  };

  it("sem login, vai para o login", async () => {
    abrirUsuarios();

    expect(await screen.findByRole("heading", { level: 1, name: "Que bom te ver de novo" })).toBeInTheDocument();
  });

  it("com login, abre com o cabeçalho do site", async () => {
    vi.spyOn(api, "get").mockResolvedValue({ data: [] });
    entrarNaConta("1");
    abrirUsuarios();

    expect(await screen.findByRole("heading", { level: 2, name: "Usuários" })).toBeInTheDocument();
    expect(screen.getByTestId("site")).toBeInTheDocument();
  });

  it("para outra conta, abre a página não encontrada, sem o cabeçalho do site", async () => {
    vi.spyOn(api, "get").mockRejectedValue(new AxiosError("404", "", undefined, null, { data: {}, status: 404, statusText: "", headers: {}, config: {} as never }));
    entrarNaConta("1");
    abrirUsuarios();

    expect(await screen.findByRole("heading", { level: 1, name: "Página não encontrada" })).toBeInTheDocument();
    expect(screen.queryByTestId("site")).not.toBeInTheDocument();
  });
});

describe("App: página de contato", () => {
  const abrirContato = async () => {
    window.history.pushState({}, "", "/contato");
    render(<App />);
    expect(await screen.findByRole("heading", { level: 1, name: "Fale com a gente" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/contato");
  };

  it("abre sem login, com Entrar e Criar conta", async () => {
    await abrirContato();

    expect(screen.queryByTestId("site")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Entrar" })).toBeInTheDocument();
  });

  it("com a conta aberta, usa o cabeçalho do site", async () => {
    entrarNaConta("1");
    await abrirContato();

    expect(screen.getByTestId("site")).toBeInTheDocument();
  });

  it("com o e-mail por confirmar ou o login vencido, abre como página aberta", async () => {
    entrarNaConta("1");
    definirEmailPendente(true);
    await abrirContato();
    expect(screen.queryByTestId("site")).not.toBeInTheDocument();

    cleanup();
    definirEmailPendente(false);
    localStorage.setItem("token", "token-vencido");
    await abrirContato();
    expect(screen.queryByTestId("site")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Abrir o Octapod" })).toBeInTheDocument();
  });
});

describe("App: avisos fora do menu", () => {
  /** Simula a largura da tela e devolve a caixa posicionada do aviso e o próprio aviso. */
  async function mostrarAviso({ celular }: { celular: boolean }) {
    vi.stubGlobal("matchMedia", (media: string) => ({ matches: celular, media, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    localStorage.setItem("token", "token-de-teste");
    render(<App />);
    act(() => void toast.success("Transação salva"));

    const cartao = (await screen.findByText("Transação salva")).parentElement as HTMLElement;
    const caixa = cartao.parentElement as HTMLElement;
    return { cartao, caixa, area: caixa.parentElement as HTMLElement };
  }

  it("no computador aparecem no canto inferior direito", async () => {
    const { caixa } = await mostrarAviso({ celular: false });

    expect(caixa.style.bottom).toBe("0px");
    expect(caixa.style.top).toBe("");
    expect(caixa.style.justifyContent).toBe("flex-end");
  });

  it("no celular aparecem logo abaixo do cabeçalho", async () => {
    const { caixa, area } = await mostrarAviso({ celular: true });

    expect(caixa.style.top).toBe("0px");
    expect(area.style.top).toBe("72px");
  });

  it("não bloqueiam os cliques no que está atrás", async () => {
    const { cartao } = await mostrarAviso({ celular: false });

    expect(cartao.style.pointerEvents).toBe("none");
  });
});
