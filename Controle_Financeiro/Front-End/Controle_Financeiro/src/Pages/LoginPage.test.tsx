import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError } from "axios";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { login } from "../Services/AuthService";
import { guardarTelaDepoisDoLogin } from "../Utils/telaDepoisDoLogin";
import { LoginPage } from "./LoginPage";
import { entrarNaConta, tokenDaConta } from "../test/sessao";

vi.mock("../Services/AuthService", () => ({ login: vi.fn(), Register: vi.fn() }));

function erroDaApi(status: number, mensagem: string) {
  return new AxiosError(String(status), "ERR_BAD_REQUEST", undefined, null, {
    data: { mensagem },
    status,
    statusText: "",
    headers: {},
    config: {} as never,
  });
}

describe("LoginPage", () => {
  it("tem título principal, título na aba do navegador e link com altura mínima", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Que bom te ver de novo" })).toBeInTheDocument();
    expect(document.title).toBe("Entrar · Octapod");
    expect(screen.getByRole("button", { name: "Esqueci minha senha" })).toHaveClass("min-h-6");
  });

  it("clicar no nome do campo leva o cursor para ele", async () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    for (const nome of ["E-mail", "Senha"]) {
      await userEvent.click(screen.getByText(nome));
      expect(screen.getByLabelText(nome)).toHaveFocus();
    }
  });

  it("mostra a frase no computador e os tentáculos como enfeite, atrás do formulário", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Todo o seu dinheiro/).closest(".hidden")).toHaveClass("lg:block");
    // Como parágrafo, o WAVE avisa que parece um título.
    expect(screen.getByText(/Todo o seu dinheiro/).tagName).toBe("DIV");
    expect(screen.getByTestId("tentaculos")).toHaveAttribute("alt", "");
    expect(screen.getByTestId("tentaculos")).toHaveClass("-z-10", "pointer-events-none");
  });

  it.each([
    [429, "Muitas tentativas. Tente de novo em alguns minutos.", "Muitas tentativas. Tente de novo em alguns minutos."],
    [403, "Esta conta está bloqueada. Fale com a gente pela página de contato.", "Esta conta está bloqueada. Fale com a gente pela página de contato."],
    [401, "E-mail ou senha incorretos..", "E-mail ou senha incorretos."],
    [500, "Erro interno no servidor.", "O Octapod não respondeu. Tente de novo em alguns minutos."],
  ])("erro %i mostra o aviso certo", async (status, mensagem, aviso) => {
    vi.mocked(login).mockRejectedValueOnce(erroDaApi(status, mensagem));
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    await userEvent.type(screen.getByPlaceholderText("E-mail"), "ana@teste.com");
    await userEvent.type(screen.getByPlaceholderText("••••••••"), "senha1234");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(aviso));
  });

  it("sem preencher, marca os dois campos, leva o foco ao primeiro e não chama a API", async () => {
    vi.mocked(login).mockClear();
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(screen.getByLabelText("E-mail")).toHaveAccessibleDescription("Escreva o e-mail.");
    expect(screen.getByLabelText("E-mail")).toHaveFocus();
    expect(screen.getByLabelText("Senha")).toBeInvalid();
    expect(login).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText("E-mail"), "ana@teste.com");
    expect(screen.getByLabelText("E-mail")).not.toBeInvalid();
    expect(screen.getByLabelText("Senha")).toBeInvalid();
  });

  it("sem resposta da API, não fala em credenciais", async () => {
    vi.mocked(login).mockRejectedValueOnce(new AxiosError("Network Error", "ERR_NETWORK"));
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    await userEvent.type(screen.getByLabelText("E-mail"), "ana@teste.com");
    await userEvent.type(screen.getByLabelText("Senha"), "senha1234");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("O Octapod não respondeu. Tente de novo em alguns minutos."));
  });

  it("diz ao gerenciador de senhas quais são os campos", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText("E-mail")).toHaveAttribute("autocomplete", "username");
    expect(screen.getByLabelText("Senha")).toHaveAttribute("autocomplete", "current-password");
  });

  it.each([false, true])("manter conectado começa desmarcado e chega ao login como %s", async (marcar) => {
    vi.mocked(login).mockResolvedValueOnce("jwt");
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );
    const opcao = screen.getByRole("checkbox", { name: "Manter conectado por 30 dias" });
    expect(opcao).not.toBeChecked();

    if (marcar) await userEvent.click(opcao);
    await userEvent.type(screen.getByPlaceholderText("E-mail"), "ana@teste.com");
    await userEvent.type(screen.getByPlaceholderText("••••••••"), "senha1234");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => expect(login).toHaveBeenLastCalledWith("ana@teste.com", "senha1234", marcar));
  });

  it("mostra o logo e o nome Octapod no topo", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("img", { name: "Octapod" })).toBeInTheDocument();
    expect(screen.getByText("Octapod")).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Controle Financeiro/i);
    expect(screen.getByRole("img", { name: "Octapod" }).closest(".min-h-screen")).toHaveClass("bg-oceano");
  });

  it("o link Esqueci minha senha leva para a tela de recuperação", async () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/esqueci-senha" element={<p>tela esqueci</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Esqueci minha senha" }));

    expect(screen.getByText("tela esqueci")).toBeInTheDocument();
  });

  it("mostra a mensagem de senha alterada vinda da tela de nova senha", () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: "/login", state: { mensagem: "Senha alterada. Entre com a nova senha." } }]}>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Senha alterada. Entre com a nova senha.");
  });

  it("leva ao contato e à página que apresenta o Octapod", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Conheça o Octapod" })).toHaveAttribute("href", "/conheca");
    expect(screen.getByRole("link", { name: "Contato" })).toHaveAttribute("href", "/contato");
  });

  it("mostra por que não entrou pelo Google", () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: "/login", state: { aviso: "Entre com a sua senha." } }]}>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Entre com a sua senha.");
  });

  it.each(["cliente-1", ""])("o botão do Google só aparece configurado (%s)", (cliente) => {
    vi.stubEnv("VITE_GOOGLE_CLIENT_ID", cliente);
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.queryAllByRole("button", { name: "Continuar com o Google" })).toHaveLength(cliente ? 1 : 0);
    vi.unstubAllEnvs();
  });

  it("leva à política de privacidade", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Política de privacidade" })).toHaveAttribute("href", "/privacidade");
  });
});

describe("LoginPage: volta para a tela de antes", () => {
  const AVISO = "Por segurança, seu acesso expirou. Entre de novo para continuar.";

  function Destino() {
    const { pathname, search } = useLocation();
    return <p>abriu {pathname + search}</p>;
  }

  async function entrar() {
    vi.mocked(login).mockResolvedValueOnce("jwt");
    await userEvent.type(screen.getByLabelText("E-mail"), "ana@teste.com");
    await userEvent.type(screen.getByLabelText("Senha"), "senha1234{Enter}");
  }

  function renderizar() {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Destino />} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it("avisa que o login terminou e volta para a aba em que a pessoa estava", async () => {
    guardarTelaDepoisDoLogin({ caminho: "/?aba=cartoes", loginTerminou: true });
    renderizar();
    expect(screen.getByRole("status")).toHaveTextContent(AVISO);
    await entrar();
    expect(await screen.findByText("abriu /?aba=cartoes")).toBeInTheDocument();
  });

  it("o link aberto sem login abre depois, sem o aviso", async () => {
    guardarTelaDepoisDoLogin({ caminho: "/imposto-de-renda", loginTerminou: false });
    renderizar();
    expect(screen.queryByText(AVISO)).not.toBeInTheDocument();
    await entrar();
    expect(await screen.findByText("abriu /imposto-de-renda")).toBeInTheDocument();
  });

  it.each(["https://site-falso.test/", "//site-falso.test", "/\\site-falso.test", "javascript:alert(1)", "/login"])("ignora o caminho %s", async (caminho) => {
    guardarTelaDepoisDoLogin({ caminho, loginTerminou: true });
    renderizar();
    await entrar();
    expect(await screen.findByText("abriu /")).toBeInTheDocument();
  });

  it("sem tela guardada abre a Visão geral", async () => {
    renderizar();
    await entrar();
    expect(await screen.findByText("abriu /")).toBeInTheDocument();
  });

  it("quem já entrou vai direto para a Visão geral", () => {
    entrarNaConta("1");
    renderizar();
    expect(screen.getByText("abriu /")).toBeInTheDocument();
    expect(screen.queryByLabelText("Senha")).not.toBeInTheDocument();
  });

  it("login vencido continua na tela de entrar", () => {
    localStorage.setItem("token", tokenDaConta("1", 1));
    renderizar();
    expect(screen.getByLabelText("Senha")).toBeInTheDocument();
  });
});
