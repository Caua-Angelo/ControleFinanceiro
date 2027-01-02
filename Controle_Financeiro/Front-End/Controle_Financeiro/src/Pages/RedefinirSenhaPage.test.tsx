import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AxiosError, AxiosHeaders } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RedefinirSenhaPage } from "./RedefinirSenhaPage";
import { chavesGuardadas, entrarComDadosGuardados } from "../test/sessao";
import { redefinirSenha } from "../Services/AuthService";

vi.mock("../Services/AuthService", () => ({ redefinirSenha: vi.fn() }));

const redefinir = vi.mocked(redefinirSenha);

function LoginFalso() {
  const location = useLocation();
  return <p>login: {(location.state as { mensagem?: string } | null)?.mensagem}</p>;
}

function renderizar(hash: string) {
  window.history.replaceState(null, "", `/redefinir-senha${hash}`);
  return render(
    <MemoryRouter initialEntries={["/redefinir-senha"]}>
      <Routes>
        <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
        <Route path="/login" element={<LoginFalso />} />
        <Route path="/esqueci-senha" element={<p>tela esqueci</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function preencher(senha: string, confirmacao: string) {
  await userEvent.type(screen.getByLabelText("Nova senha"), senha);
  await userEvent.type(screen.getByLabelText("Confirme a nova senha"), confirmacao);
  await userEvent.click(screen.getByRole("button", { name: "Salvar nova senha" }));
}

describe("RedefinirSenhaPage", () => {
  beforeEach(() => {
    redefinir.mockReset();
  });
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("lê o token do fragmento e tira ele da URL", () => {
    renderizar("#token=abc123");

    expect(window.location.hash).toBe("");
    expect(window.location.pathname).toBe("/redefinir-senha");
    expect(screen.getByLabelText("Nova senha")).toBeInTheDocument();
  });

  it("senhas diferentes avisam sem chamar a API", async () => {
    renderizar("#token=abc123");

    await preencher("senhaNova123", "senhaNova124");

    expect(screen.getByLabelText("Confirme a nova senha")).toHaveAccessibleDescription("As duas senhas estão diferentes. Digite a mesma nas duas caixas.");
    expect(redefinir).not.toHaveBeenCalled();
  });

  it("senha curta avisa sem chamar a API", async () => {
    renderizar("#token=abc123");

    await preencher("1234567", "1234567");

    expect(screen.getByLabelText("Nova senha")).toHaveAccessibleDescription("No mínimo 8 caracteres. A senha deve ter no mínimo 8 caracteres.");
    expect(redefinir).not.toHaveBeenCalled();
  });

  it("sem token mostra link inválido e leva para pedir um novo", async () => {
    renderizar("");

    expect(screen.getByRole("alert")).toHaveTextContent("Este link não vale mais: ele venceu ou já foi usado. Peça um novo.");
    expect(screen.queryByLabelText("Nova senha")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Pedir um novo link" }));
    expect(screen.getByText("tela esqueci")).toBeInTheDocument();
  });

  it("sucesso troca a senha, apaga a sessão salva e vai para o login com a mensagem", async () => {
    entrarComDadosGuardados();
    redefinir.mockResolvedValue();
    renderizar("#token=abc123");

    await preencher("senhaNova123", "senhaNova123");

    expect(redefinir).toHaveBeenCalledWith("abc123", "senhaNova123");
    expect(await screen.findByText("login: Senha alterada. Entre com a nova senha.")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
    expect(chavesGuardadas()).toEqual([]);
  });

  it("link expirado mostra a mensagem da API e o botão de pedir outro", async () => {
    redefinir.mockRejectedValue(
      new AxiosError("400", "ERR_BAD_REQUEST", undefined, null, {
        data: { mensagem: "Este link não vale mais: ele venceu ou já foi usado. Peça um novo." },
        status: 400,
        statusText: "",
        headers: new AxiosHeaders(),
        config: { headers: new AxiosHeaders() },
      }),
    );
    renderizar("#token=abc123");

    await preencher("senhaNova123", "senhaNova123");

    expect(await screen.findByRole("alert")).toHaveTextContent("Este link não vale mais: ele venceu ou já foi usado. Peça um novo.");
    expect(screen.getByRole("button", { name: "Pedir um novo link" })).toBeInTheDocument();
  });

  it("usa o mesmo fundo e cartão do login", () => {
    renderizar("#token=abc123");

    const titulo = screen.getByRole("heading", { name: "Nova senha" });
    expect(titulo.closest(".min-h-screen")).toHaveClass("bg-oceano");
    expect(titulo.closest(".max-w-md")).toHaveClass("w-full", "rounded-2xl", "p-6");
  });
});
