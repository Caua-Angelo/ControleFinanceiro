import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { confirmarEmail, logout } from "../Services/AuthService";
import { erroDaApi } from "../test/erroDaApi";
import { ConfirmarEmailPage } from "./ConfirmarEmailPage";

vi.mock("../Services/AuthService", () => ({ confirmarEmail: vi.fn(), logout: vi.fn() }));

const confirmar = vi.mocked(confirmarEmail);

function renderizar(hash: string, busca = "") {
  window.history.replaceState(null, "", `/confirmar-email${busca}${hash}`);
  render(
    <MemoryRouter initialEntries={[`/confirmar-email${busca}`]}>
      <Routes>
        <Route path="/confirmar-email" element={<ConfirmarEmailPage />} />
        <Route path="/" element={<p>início</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

const clicar = (nome: string) => userEvent.click(screen.getByRole("button", { name: nome }));

describe("ConfirmarEmailPage", () => {
  beforeEach(() => {
    confirmar.mockReset();
    vi.mocked(logout).mockReset();
  });
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("tira o token da URL e não chama a API antes do clique", () => {
    renderizar("#token=abc123");

    expect(window.location.hash).toBe("");
    expect(screen.getByRole("button", { name: "Confirmar e-mail" })).toBeInTheDocument();
    expect(confirmar).not.toHaveBeenCalled();
  });

  it("o clique confirma e oferece entrar no site", async () => {
    confirmar.mockResolvedValue();
    renderizar("#token=abc123");
    await clicar("Confirmar e-mail");

    expect(confirmar).toHaveBeenCalledWith("abc123");
    expect(await screen.findByRole("status")).toHaveTextContent("E-mail confirmado.");
    expect(logout).not.toHaveBeenCalled();
    await clicar("Entrar no Octapod");
    expect(screen.getByText("início")).toBeInTheDocument();
  });

  it("no link de troca, sai da sessão antiga e pede para entrar com o e-mail novo", async () => {
    confirmar.mockResolvedValue();
    renderizar("#token=abc123", "?troca=1");
    expect(screen.getByText("Falta só um clique para trocar o e-mail da sua conta")).toBeInTheDocument();
    await clicar("Confirmar e-mail");

    expect(await screen.findByRole("status")).toHaveTextContent("E-mail trocado. Entre com o e-mail novo e a mesma senha.");
    expect(logout).toHaveBeenCalledOnce();
  });

  it("troca recusada mantém a sessão e mostra o motivo", async () => {
    confirmar.mockRejectedValue(erroDaApi(409, "E-mail já cadastrado."));
    renderizar("#token=abc123", "?troca=1");
    await clicar("Confirmar e-mail");

    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail já cadastrado.");
    expect(logout).not.toHaveBeenCalled();
  });

  it("link recusado mostra a mensagem da API e oferece entrar", async () => {
    const mensagem = "Este link não vale mais: ele venceu ou já foi usado. Entre na sua conta para pedir outro.";
    confirmar.mockRejectedValue(erroDaApi(400, mensagem));
    renderizar("#token=abc123");
    await clicar("Confirmar e-mail");

    expect(await screen.findByRole("alert")).toHaveTextContent(mensagem);
    expect(screen.queryByRole("button", { name: "Confirmar e-mail" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrar no Octapod" })).toBeInTheDocument();
  });

  it("falha de conexão deixa tentar de novo", async () => {
    confirmar.mockRejectedValue(new Error("rede"));
    renderizar("#token=abc123");
    await clicar("Confirmar e-mail");

    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível confirmar agora. Tente de novo.");
    expect(screen.getByRole("button", { name: "Confirmar e-mail" })).toBeEnabled();
  });

  it("sem token mostra link inválido sem chamar a API", () => {
    renderizar("");

    expect(screen.getByRole("alert")).toHaveTextContent("Este link não vale mais");
    expect(confirmar).not.toHaveBeenCalled();
  });
});
