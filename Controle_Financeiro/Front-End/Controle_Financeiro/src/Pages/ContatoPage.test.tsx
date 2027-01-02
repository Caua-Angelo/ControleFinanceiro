import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { enviarContato } from "../Services/ContatoService";
import { getUsuarioLogado } from "../Services/UsuarioService";
import { erroDaApi } from "../test/erroDaApi";
import { entrarNaConta } from "../test/sessao";
import { definirEmailPendente } from "../Utils/emailPendente";
import { ContatoPage } from "./ContatoPage";
import { MolduraAberta } from "../routes/MolduraAberta";

vi.mock("../Services/ContatoService", () => ({ enviarContato: vi.fn() }));
vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn() }));

const abrir = () =>
  render(
    <MemoryRouter>
      <ContatoPage />
    </MemoryRouter>,
  );
const campo = (nome: string) => screen.getByRole("textbox", { name: nome });
const enviar = () => userEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));

async function preencher() {
  await userEvent.type(campo("Nome"), "Bia");
  await userEvent.type(campo("E-mail"), "bia@teste.com");
  await userEvent.type(campo("Mensagem"), "Não consigo entrar");
}

beforeEach(() => {
  localStorage.clear();
  vi.mocked(enviarContato).mockReset().mockResolvedValue();
  vi.mocked(getUsuarioLogado).mockReset().mockResolvedValue({ id: 1, nome: "Ana", dataNascimento: null, email: "ana@teste.com", emailConfirmado: true });
});
afterEach(() => localStorage.clear());

describe("ContatoPage", () => {
  it("sem login, abre com os campos vazios, o e-mail do Octapod e os links, sem prometer prazo", () => {
    abrir();

    expect(document.title).toBe("Contato · Octapod");
    expect(screen.getByRole("heading", { level: 1, name: "Fale com a gente" })).toBeInTheDocument();
    expect(campo("Nome")).toHaveValue("");
    expect(getUsuarioLogado).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "octapod.app@gmail.com" })).toHaveAttribute("href", "mailto:octapod.app@gmail.com");
    expect(screen.getByRole("link", { name: "Conheça o Octapod" })).toHaveAttribute("href", "/conheca");
    expect(screen.getByRole("link", { name: "Privacidade" })).toHaveAttribute("href", "/privacidade");
    expect(document.body.textContent).not.toMatch(/dias? út/);
  });

  it("sem login, a página também fica na folha, entre o topo e o rodapé azuis", () => {
    render(
      <MemoryRouter>
        <MolduraAberta />
      </MemoryRouter>,
    );
    expect(screen.getByRole("main")).toHaveClass("bg-superficie");
    expect(screen.getByRole("main").parentElement).toHaveClass("bg-oceano");
  });

  it("com a conta aberta, traz o nome e o e-mail sem apagar o que a pessoa já escreveu", async () => {
    entrarNaConta("1");
    let responder!: () => void;
    vi.mocked(getUsuarioLogado).mockReturnValue(
      new Promise((resolve) => {
        responder = () => resolve({ id: 1, nome: "Ana", dataNascimento: null, email: "ana@teste.com", emailConfirmado: true });
      }),
    );
    abrir();

    await userEvent.type(campo("Nome"), "Bia");
    responder();

    await waitFor(() => expect(campo("E-mail")).toHaveValue("ana@teste.com"));
    expect(campo("Nome")).toHaveValue("Bia");
  });

  it("com o e-mail por confirmar, não consulta a conta", () => {
    entrarNaConta("1");
    definirEmailPendente(true);
    abrir();

    expect(getUsuarioLogado).not.toHaveBeenCalled();
    definirEmailPendente(false);
  });

  it("trocar o assunto muda o cartão e a dica da mensagem", async () => {
    abrir();
    expect(screen.getByRole("button", { name: "Dúvida" })).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(screen.getByRole("button", { name: "Problema" }));

    expect(screen.getByRole("button", { name: "Problema" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Dúvida" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("region", { name: "Quem responde" })).toHaveTextContent("Cuida dos problemas");
    expect(campo("Mensagem")).toHaveAttribute("placeholder", "O que aconteceu, e em qual tela?");
  });

  it("conta as letras e para em 1000", async () => {
    abrir();
    await userEvent.type(campo("Mensagem"), "Oi");

    expect(screen.getByText("2 / 1000")).toBeInTheDocument();
    expect(campo("Mensagem")).toHaveAttribute("maxlength", "1000");
  });

  it("envia, leva o foco à confirmação e deixa escrever outra", async () => {
    abrir();
    await preencher();
    await userEvent.click(screen.getByRole("button", { name: "Minha conta" }));
    await enviar();

    expect(enviarContato).toHaveBeenCalledExactlyOnceWith({ nome: "Bia", email: "bia@teste.com", assunto: "conta", mensagem: "Não consigo entrar" });
    expect(await screen.findByRole("heading", { name: "Mensagem enviada" })).toHaveFocus();
    expect(screen.getByText("bia@teste.com")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Enviar outra" }));
    expect(campo("Mensagem")).toHaveValue("");
    expect(campo("Nome")).toHaveValue("Bia");
  });

  it.each([
    ["com a mensagem da API", erroDaApi(429, "Recebemos muitas mensagens hoje."), "Recebemos muitas mensagens hoje."],
    ["sem resposta da API", new Error("rede"), "Não foi possível enviar agora. Tente de novo ou escreva para octapod.app@gmail.com."],
  ])("se falhar %s, avisa e mantém o que foi escrito", async (_, erro, aviso) => {
    vi.mocked(enviarContato).mockRejectedValue(erro);
    abrir();
    await preencher();
    await enviar();

    expect(await screen.findByRole("alert")).toHaveTextContent(aviso);
    expect(campo("Mensagem")).toHaveValue("Não consigo entrar");
    expect(screen.getByRole("button", { name: "Enviar mensagem" })).toBeEnabled();
  });

  it("sem e-mail e sem mensagem, marca os dois e leva o foco ao e-mail", async () => {
    abrir();
    await userEvent.type(campo("Nome"), "Bia");
    await enviar();

    expect(campo("E-mail")).toBeInvalid();
    expect(campo("E-mail")).toHaveAccessibleDescription(/Escreva o e-mail\./);
    expect(campo("E-mail")).toHaveFocus();
    expect(campo("Mensagem")).toBeInvalid();
    expect(enviarContato).not.toHaveBeenCalled();
  });
});
