import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { enviarConfirmacao } from "../Services/AuthService";
import { reaproveitar, temRespostaRecente } from "../Services/respostasRecentes";
import { getUsuarioLogado } from "../Services/UsuarioService";
import { definirEmailPendente, lerEmailPendente } from "../Utils/emailPendente";
import { entrarNaConta } from "../test/sessao";
import { erroDaApi } from "../test/erroDaApi";
import { ModalConfirmarEmail } from "./ModalConfirmarEmail";

vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn() }));
vi.mock("../Services/AuthService", async (original) => ({
  ...(await original<typeof import("../Services/AuthService")>()),
  enviarConfirmacao: vi.fn(),
}));

const consultar = vi.mocked(getUsuarioLogado);
const enviar = vi.mocked(enviarConfirmacao);
const conta = (emailConfirmado: boolean) => ({ id: 1, nome: "Ana", dataNascimento: "1996-01-01", email: "ana@teste.com", emailConfirmado });

async function abrir() {
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<ModalConfirmarEmail />} />
        <Route path="/login" element={<p>tela de login</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByText("ana@teste.com");
}

const clicar = (nome: string) => userEvent.click(screen.getByRole("button", { name: nome }));

describe("ModalConfirmarEmail", () => {
  beforeEach(() => {
    localStorage.setItem("token", "jwt");
    definirEmailPendente(true);
    consultar.mockReset().mockResolvedValue(conta(false));
    enviar.mockReset().mockResolvedValue();
  });

  it("confere sempre com a API, porque o link abre em outra aba ou aparelho", async () => {
    entrarNaConta("1");
    await abrir();
    await reaproveitar("/usuarios/me", async () => conta(false));
    consultar.mockImplementationOnce(async () => conta(!temRespostaRecente("/usuarios/me")));
    await clicar("Já confirmei");

    await waitFor(() => expect(lerEmailPendente()).toBe(false));
  });

  it("não tem botão de fechar e continua aberto com Esc e clique fora", async () => {
    await abrir();
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Enviar outro link", "Já confirmei", "Sair"]);
    // O modal ocupa a tela inteira, então o título dele é o da página.
    expect(screen.getByRole("heading", { level: 1, name: "Confirme seu e-mail" })).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("dialog").parentElement!);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(lerEmailPendente()).toBe(true);
  });

  it("Enviar link avisa que o link saiu", async () => {
    await abrir();
    await clicar("Enviar outro link");

    expect(enviar).toHaveBeenCalledOnce();
    expect(await screen.findByRole("status")).toHaveTextContent("Link enviado. Ele vale por 24 horas.");
  });

  it("acima do limite mostra a mensagem da API", async () => {
    const mensagem = "Você já pediu vários links. Olhe o spam ou tente de novo em uma hora.";
    enviar.mockRejectedValue(erroDaApi(429, mensagem));
    await abrir();
    await clicar("Enviar outro link");

    expect(await screen.findByRole("alert")).toHaveTextContent(mensagem);
  });

  it("Já confirmei sem ter confirmado avisa e mantém o modal", async () => {
    await abrir();
    await clicar("Já confirmei");

    expect(await screen.findByRole("alert")).toHaveTextContent("Seu e-mail ainda não foi confirmado.");
    expect(lerEmailPendente()).toBe(true);
  });

  it("Já confirmei depois de confirmar libera o site", async () => {
    await abrir();
    consultar.mockResolvedValue(conta(true));
    await clicar("Já confirmei");

    await waitFor(() => expect(lerEmailPendente()).toBe(false));
    expect(localStorage.getItem("token")).toBe("jwt");
  });

  it("confere sozinho quando a pessoa volta para a aba", async () => {
    await abrir();
    consultar.mockResolvedValue(conta(true));
    fireEvent.focus(window);

    await waitFor(() => expect(lerEmailPendente()).toBe(false));
  });

  it("sem conexão, Já confirmei avisa e deixa tentar de novo", async () => {
    await abrir();
    consultar.mockRejectedValue(new Error("rede"));
    await clicar("Já confirmei");

    expect(await screen.findByRole("alert")).toHaveTextContent("Não conseguimos ver agora se o e-mail foi confirmado. Tente de novo.");
    expect(screen.getByRole("button", { name: "Já confirmei" })).toBeEnabled();
  });

  it("Sair encerra a sessão e vai para o login", async () => {
    await abrir();
    await clicar("Sair");

    expect(screen.getByText("tela de login")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
    expect(lerEmailPendente()).toBe(false);
  });
});
