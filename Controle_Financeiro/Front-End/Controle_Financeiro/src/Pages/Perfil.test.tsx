import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import toast from "react-hot-toast";
import { StrictMode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { atualizarUsuario, getUsuarioLogado, pedirTrocaDeEmail, salvarMostrarProximaFatura } from "../Services/UsuarioService";
import { erroDaApi } from "../test/erroDaApi";
import { entrarNaConta } from "../test/sessao";
import { lerUltimosDados } from "../Utils/ultimosDados";
import { Perfil } from "./Perfil";

vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));
vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn(), atualizarUsuario: vi.fn(), pedirTrocaDeEmail: vi.fn(), salvarMostrarProximaFatura: vi.fn() }));

const ANA = { id: 1, nome: "Ana Souza", dataNascimento: "1998-05-10", email: "ana@exemplo.test", emailConfirmado: true };

const nome = () => screen.getByLabelText("Nome");
const senha = () => screen.getByLabelText("Senha atual");
const novoEmail = () => screen.getByLabelText("Novo e-mail");

async function renderizar() {
  render(<Perfil />);
  await screen.findByDisplayValue("Ana Souza");
}

async function pedirTroca() {
  await userEvent.type(novoEmail(), "nova@exemplo.test");
  await userEvent.type(senha(), "senha1234");
  await userEvent.click(screen.getByRole("button", { name: "Enviar link" }));
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getUsuarioLogado).mockResolvedValue(ANA);
});

describe("Perfil", () => {
  it("tem título principal e título na aba do navegador", async () => {
    await renderizar();

    expect(screen.getByRole("heading", { level: 1, name: "Perfil" })).toBeInTheDocument();
    expect(document.title).toBe("Perfil · Octapod");
  });

  it("mostra os dados da conta logada", async () => {
    await renderizar();

    expect(screen.getByLabelText("Data de nascimento")).toHaveValue("1998-05-10");
    const conta = within(screen.getByTestId("identificacao"));
    expect(conta.getByText("AS")).toBeInTheDocument();
    expect(conta.getByText("Ana Souza")).toBeInTheDocument();
    expect(conta.getByText("ana@exemplo.test")).toBeInTheDocument();
  });

  it("o nome em destaque só muda depois de salvo", async () => {
    vi.mocked(atualizarUsuario).mockResolvedValue({ ...ANA, nome: "Bia Lima" });
    await renderizar();
    const conta = within(screen.getByTestId("identificacao"));
    await userEvent.clear(nome());
    await userEvent.type(nome(), "Bia Lima");
    expect(conta.getByText("Ana Souza")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await conta.findByText("Bia Lima")).toBeInTheDocument();
    expect(conta.getByText("BL")).toBeInTheDocument();
  });

  it("resposta atrasada de uma consulta repetida não apaga o que foi digitado", async () => {
    let responderAtrasada!: (usuario: typeof ANA) => void;
    vi.mocked(getUsuarioLogado)
      .mockReturnValueOnce(new Promise((resolve) => (responderAtrasada = resolve)))
      .mockResolvedValueOnce(ANA);
    render(<Perfil />, { wrapper: StrictMode });
    await screen.findByDisplayValue("Ana Souza");
    await userEvent.clear(nome());
    await userEvent.type(nome(), "Ana Lima");

    await act(async () => responderAtrasada(ANA));

    expect(nome()).toHaveValue("Ana Lima");
  });

  it("salva o nome novo e avisa", async () => {
    vi.mocked(atualizarUsuario).mockResolvedValue({ ...ANA, nome: "Ana Lima" });
    await renderizar();
    await userEvent.clear(nome());
    await userEvent.type(nome(), "Ana Lima ");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(atualizarUsuario).toHaveBeenCalledWith({ nome: "Ana Lima ", dataNascimento: "1998-05-10" });
    expect(toast.success).toHaveBeenCalledWith("Dados salvos!");
    expect(nome()).toHaveValue("Ana Lima");
  });

  it("mostra o motivo quando a API recusa o nome", async () => {
    vi.mocked(atualizarUsuario).mockRejectedValue(erroDaApi(400, "O nome do usuário deve ter entre 3 e 60 caracteres."));
    await renderizar();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(toast.error).toHaveBeenCalledWith("O nome do usuário deve ter entre 3 e 60 caracteres.");
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("pede a troca, explica que falta o link e continua mostrando o e-mail atual", async () => {
    vi.mocked(pedirTrocaDeEmail).mockResolvedValue();
    await renderizar();
    await pedirTroca();

    expect(pedirTrocaDeEmail).toHaveBeenCalledWith("nova@exemplo.test", "senha1234");
    expect(await screen.findByRole("status")).toHaveTextContent("Enviamos um link para nova@exemplo.test.");
    const conta = within(screen.getByTestId("identificacao"));
    expect(conta.getByText("AS")).toBeInTheDocument();
    expect(conta.getByText("Ana Souza")).toBeInTheDocument();
    expect(conta.getByText("ana@exemplo.test")).toBeInTheDocument();
  });

  it("o nome em destaque só muda depois de salvo", async () => {
    vi.mocked(atualizarUsuario).mockResolvedValue({ ...ANA, nome: "Bia Lima" });
    await renderizar();
    const conta = within(screen.getByTestId("identificacao"));
    await userEvent.clear(nome());
    await userEvent.type(nome(), "Bia Lima");
    expect(conta.getByText("Ana Souza")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await conta.findByText("Bia Lima")).toBeInTheDocument();
    expect(conta.getByText("BL")).toBeInTheDocument();
    expect(senha()).toHaveValue("");
  });

  it("senha errada mostra o motivo, limpa só a senha e deixa tentar de novo", async () => {
    vi.mocked(pedirTrocaDeEmail).mockRejectedValue(erroDaApi(400, "Senha incorreta."));
    await renderizar();
    await pedirTroca();

    expect(await screen.findByRole("alert")).toHaveTextContent("Senha incorreta.");
    expect(senha()).toHaveValue("");
    expect(novoEmail()).toHaveValue("nova@exemplo.test");
    expect(screen.getByRole("button", { name: "Enviar link" })).toBeEnabled();
  });

  it("sem conseguir carregar, avisa e não deixa salvar por cima", async () => {
    vi.mocked(getUsuarioLogado).mockRejectedValue(new Error("rede"));
    render(<Perfil />);

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Erro ao carregar o seu perfil"));
    expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Enviar link" })).toBeDisabled();
  });
});

describe("Perfil: próxima fatura", () => {
  const opcao = () => screen.getByRole("switch", { name: "Mostrar a próxima fatura depois do vencimento" });

  it("começa desligada e, ao ligar, grava na conta e neste navegador", async () => {
    entrarNaConta("1");
    vi.mocked(salvarMostrarProximaFatura).mockResolvedValue();
    await renderizar();
    expect(opcao()).not.toBeChecked();

    await userEvent.click(opcao());

    expect(opcao()).toBeChecked();
    expect(salvarMostrarProximaFatura).toHaveBeenCalledExactlyOnceWith(true);
    await vi.waitFor(() => expect(lerUltimosDados("preferencias")).toMatchObject({ mostrarProximaFatura: true }));
  });

  it("mostra a escolha da conta", async () => {
    vi.mocked(getUsuarioLogado).mockResolvedValue({ ...ANA, mostrarProximaFatura: true });
    await renderizar();

    expect(opcao()).toBeChecked();
  });

  it("volta ao que era e avisa se não gravar", async () => {
    entrarNaConta("1");
    vi.mocked(salvarMostrarProximaFatura).mockRejectedValue(new Error("fora do ar"));
    await renderizar();

    await userEvent.click(opcao());

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Não foi possível salvar. Tente de novo."));
    expect(opcao()).not.toBeChecked();
    expect(lerUltimosDados("preferencias")).toBeNull();
  });

  it("um clique durante o envio não manda outro", async () => {
    let terminar!: () => void;
    vi.mocked(salvarMostrarProximaFatura).mockReturnValue(new Promise((resolve) => (terminar = resolve)));
    await renderizar();

    await userEvent.click(opcao());
    await userEvent.click(opcao());
    expect(opcao()).toBeChecked();
    await act(async () => terminar());

    expect(salvarMostrarProximaFatura).toHaveBeenCalledTimes(1);
  });
});
