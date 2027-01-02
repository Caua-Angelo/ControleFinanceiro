import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError } from "axios";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { login, Register } from "../Services/AuthService";
import { RegisterPage } from "./RegisterPage";
import { entrarNaConta } from "../test/sessao";

vi.mock("../Services/AuthService", () => ({ login: vi.fn(), Register: vi.fn() }));

function LoginFalso() {
  return <p>login: {(useLocation().state as { mensagem?: string } | null)?.mensagem}</p>;
}

function cadastrar() {
  render(
    <MemoryRouter initialEntries={["/register"]}>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<p>dentro do site</p>} />
        <Route path="/login" element={<LoginFalso />} />
      </Routes>
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Ana" } });
  fireEvent.change(screen.getByPlaceholderText("E-mail"), { target: { value: "ana@teste.com" } });
  fireEvent.change(screen.getByPlaceholderText("••••••••"), { target: { value: "senha1234" } });
  fireEvent.submit(screen.getByRole("button", { name: "Criar conta" }).closest("form")!);
}

describe("RegisterPage", () => {
  it("clicar no nome do campo leva o cursor para ele", async () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    for (const nome of ["Nome", "E-mail", "Senha"]) {
      await userEvent.click(screen.getByText(nome));
      expect(screen.getByLabelText(nome)).toHaveFocus();
    }
  });

  it("pede só nome, e-mail e senha", () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );
    expect([...document.querySelectorAll("input")].map((campo) => campo.id)).toEqual(["nome", "email", "senha"]);
  });

  it("diz ao gerenciador de senhas que a senha é nova", () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText("E-mail")).toHaveAttribute("autocomplete", "username");
    expect(screen.getByLabelText("Senha")).toHaveAttribute("autocomplete", "new-password");
  });

  it("depois do cadastro entra na conta", async () => {
    vi.mocked(Register).mockResolvedValueOnce({} as never);
    vi.mocked(login).mockResolvedValueOnce("jwt");
    cadastrar();

    expect(await screen.findByText("dentro do site")).toBeInTheDocument();
    expect(Register).toHaveBeenCalledWith("Ana", "ana@teste.com", "senha1234");
    expect(login).toHaveBeenCalledWith("ana@teste.com", "senha1234");
  });

  it("se o login depois do cadastro falhar, manda para a tela de login", async () => {
    vi.mocked(Register).mockResolvedValueOnce({} as never);
    vi.mocked(login).mockRejectedValueOnce(new Error("429"));
    cadastrar();

    expect(await screen.findByText("login: Conta criada. Entre com a sua senha.")).toBeInTheDocument();
  });

  it("acima do limite mostra a mensagem de muitas tentativas", async () => {
    vi.mocked(Register).mockRejectedValueOnce(
      new AxiosError("429", "ERR_BAD_REQUEST", undefined, null, {
        data: { mensagem: "Muitas tentativas. Tente de novo em alguns minutos." },
        status: 429,
        statusText: "",
        headers: {},
        config: {} as never,
      }),
    );
    cadastrar();

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Muitas tentativas. Tente de novo em alguns minutos."));
  });

  it("mostra o logo e o nome Octapod no topo", () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("img", { name: "Octapod" })).toBeInTheDocument();
    expect(screen.getByText("Octapod")).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Controle Financeiro/i);
    expect(screen.getByRole("img", { name: "Octapod" }).closest(".min-h-screen")).toHaveClass("bg-oceano");
  });

  it("deixa criar a conta pelo Google", () => {
    vi.stubEnv("VITE_GOOGLE_CLIENT_ID", "cliente-1");
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("button", { name: "Continuar com o Google" })).toBeInTheDocument();
    vi.unstubAllEnvs();
  });

  it("leva à política de privacidade", () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Política de privacidade" })).toHaveAttribute("href", "/privacidade");
  });

  it("quem já entrou vai direto para a Visão geral", () => {
    entrarNaConta("1");
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<p>dentro do site</p>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText("dentro do site")).toBeInTheDocument();
  });

  it("sem preencher, cada campo diz o que falta e nada é enviado", async () => {
    vi.mocked(Register).mockClear();
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(screen.getByLabelText("Nome")).toHaveAccessibleDescription("Escreva o seu nome.");
    expect(screen.getByLabelText("Nome")).toHaveFocus();
    expect(screen.getByLabelText("E-mail")).toHaveAccessibleDescription("Escreva o e-mail.");
    expect(screen.getByLabelText("Senha")).toHaveAccessibleDescription("No mínimo 8 caracteres. Escreva uma senha.");
    expect(Register).not.toHaveBeenCalled();
  });
});
