import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError } from "axios";
import toast, { Toaster } from "react-hot-toast";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { enviarLinkParaConta, listarContas } from "../Services/AdminUsuariosService";
import type { ContaResponse } from "../Types/ContaResponse";
import { UsuariosPage } from "./UsuariosPage";

vi.mock("../Services/AdminUsuariosService", () => ({ listarContas: vi.fn(), enviarLinkParaConta: vi.fn() }));

const conta = (id: number, nome: string, mais: Partial<ContaResponse> = {}): ContaResponse => ({
  id,
  nome,
  email: `conta${id}@teste.com`,
  criadoEm: "2026-12-28T15:00:00Z",
  emailConfirmado: true,
  temSenha: true,
  entraComGoogle: false,
  lancamentos: 0,
  dono: false,
  ...mais,
});

const CONTAS = [
  conta(1, "Ana Dona", { dono: true, criadoEm: null, entraComGoogle: true, lancamentos: 1412 }),
  conta(2, "João Almeida", { emailConfirmado: false }),
  conta(3, "Rafael Nunes", { temSenha: false, entraComGoogle: true, lancamentos: 23 }),
];

const erroDaApi = (status: number, mensagem?: string) =>
  new AxiosError(String(status), "ERR_BAD_REQUEST", undefined, null, { data: { mensagem }, status, statusText: "", headers: {}, config: {} as never });

beforeEach(() => {
  vi.mocked(listarContas).mockReset().mockResolvedValue(CONTAS);
  vi.mocked(enviarLinkParaConta).mockReset().mockResolvedValue();
});

// Um aviso de um teste continuaria na tela do próximo.
afterEach(() => act(() => toast.remove()));

function renderizar() {
  render(
    <MemoryRouter initialEntries={["/usuarios"]}>
      <Routes>
        <Route path="/usuarios" element={<UsuariosPage />} />
        <Route path="*" element={<p>Página não encontrada</p>} />
      </Routes>
      <Toaster />
    </MemoryRouter>,
  );
}

const linha = async (nome: string) => (await screen.findByRole("heading", { level: 3, name: new RegExp(nome) })).closest("li")!;

async function abrirAcoes(nome: string) {
  const botao = within(await linha(nome)).getByRole("button", { name: `Ações de ${nome}` });
  await userEvent.click(botao);
  return botao;
}

describe("UsuariosPage: lista", () => {
  it("mostra os dados de cada conta e o total", async () => {
    renderizar();

    const dona = await linha("Ana Dona");
    expect(screen.getByText("3 contas, 1 sem confirmar o e-mail")).toBeInTheDocument();
    for (const texto of ["Você", "conta1@teste.com", "Sem registro", "Confirmado", "Senha e Google", "1.412"]) expect(dona).toHaveTextContent(texto);
    for (const texto of ["28/12/2026", "Falta confirmar", "Senha"]) expect(await linha("João Almeida")).toHaveTextContent(texto);
    expect(await linha("Rafael Nunes")).toHaveTextContent(/Entra comGoogle/);
    expect(document.title).toBe("Usuários · Octapod");
  });

  it("a conta do dono não tem ações", async () => {
    renderizar();

    expect(within(await linha("Ana Dona")).queryByRole("button")).not.toBeInTheDocument();
  });

  it("com uma conta só e confirmada, o total fica no singular", async () => {
    vi.mocked(listarContas).mockResolvedValue([CONTAS[0]]);
    renderizar();

    expect(await screen.findByText("1 conta")).toBeInTheDocument();
  });

  it("para outra conta, a API responde 404 e abre a página não encontrada", async () => {
    vi.mocked(listarContas).mockRejectedValue(erroDaApi(404));
    renderizar();

    expect(await screen.findByText("Página não encontrada")).toBeInTheDocument();
    expect(screen.queryByText("Usuários")).not.toBeInTheDocument();
  });

  it("se a consulta falhar, avisa e deixa tentar de novo", async () => {
    vi.mocked(listarContas).mockRejectedValueOnce(erroDaApi(500));
    renderizar();

    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível carregar as contas.");
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(await linha("Ana Dona")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("UsuariosPage: busca", () => {
  it.each(["joao", "CONTA2@teste"])("acha por parte do nome, sem acento, ou do e-mail: %s", async (texto) => {
    renderizar();
    await userEvent.type(await screen.findByRole("searchbox", { name: "Buscar por nome ou e-mail" }), texto);

    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["João Almeida"]);
  });

  it("sem resultado, diz que não achou", async () => {
    renderizar();
    await userEvent.type(await screen.findByRole("searchbox"), "zebra");

    expect(screen.getByText("Nenhuma conta encontrada.")).toBeInTheDocument();
  });
});

describe("UsuariosPage: envio dos links", () => {
  it("reenvia a confirmação só depois de mostrar para quem vai", async () => {
    renderizar();
    const botao = await abrirAcoes("João Almeida");
    await userEvent.click(screen.getByRole("button", { name: "Reenviar confirmação" }));

    const janela = screen.getByRole("dialog", { name: "Reenviar a confirmação?" });
    expect(janela).toHaveTextContent("João Almeida vai receber o link em conta2@teste.com.");
    expect(within(janela).getByRole("button", { name: "Cancelar" })).toHaveFocus();
    expect(enviarLinkParaConta).not.toHaveBeenCalled();

    await userEvent.click(within(janela).getByRole("button", { name: "Enviar" }));

    expect(enviarLinkParaConta).toHaveBeenCalledExactlyOnceWith(2, "confirmacao");
    expect(await screen.findByText("Link enviado para conta2@teste.com")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(botao).toHaveFocus();
  });

  it("cancelar não envia nada", async () => {
    renderizar();
    await abrirAcoes("João Almeida");
    await userEvent.click(screen.getByRole("button", { name: "Link de nova senha" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(enviarLinkParaConta).not.toHaveBeenCalled();
  });

  it("conta confirmada que só entra pelo Google: só o link para criar senha", async () => {
    renderizar();
    await abrirAcoes("Rafael Nunes");

    expect(screen.queryByRole("button", { name: "Reenviar confirmação" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Link para criar senha" }));
    await userEvent.click(within(screen.getByRole("dialog", { name: "Enviar link para criar senha?" })).getByRole("button", { name: "Enviar" }));

    expect(enviarLinkParaConta).toHaveBeenCalledExactlyOnceWith(3, "senha");
  });

  it.each([
    [429, "Esta conta já recebeu vários links. Tente de novo em uma hora."],
    [502, "O link não foi enviado. Tente de novo mais tarde."],
  ])("com erro %i, mostra a mensagem na janela e não diz que enviou", async (status, mensagem) => {
    vi.mocked(enviarLinkParaConta).mockRejectedValue(erroDaApi(status, mensagem));
    renderizar();
    await abrirAcoes("João Almeida");
    await userEvent.click(screen.getByRole("button", { name: "Link de nova senha" }));
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(mensagem);
    expect(screen.queryByText(/Link enviado/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
