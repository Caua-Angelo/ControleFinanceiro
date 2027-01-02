import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import toast from "react-hot-toast";
import { StrictMode, type ReactElement } from "react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { guardarSimulacao, lerSimulacao, PADRAO } from "../Utils/simulacao";
import { atualizarUsuario, excluirConta, getUsuarioLogado, pedirTrocaDeEmail, trocarSenha, salvarLembreteVencimento, salvarMoeda, salvarMostrarProximaFatura } from "../Services/UsuarioService";
import { definirMoeda, moedaAtual } from "../Utils/moeda";
import { erroDaApi } from "../test/erroDaApi";
import { entrarNaConta } from "../test/sessao";
import { lerUltimosDados } from "../Utils/ultimosDados";
import { pedirRecuperacaoSenha } from "../Services/AuthService";
import { Perfil } from "./Perfil";

vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));
vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn(), atualizarUsuario: vi.fn(), pedirTrocaDeEmail: vi.fn(), salvarMostrarProximaFatura: vi.fn(), salvarLembreteVencimento: vi.fn(), salvarMoeda: vi.fn(), trocarSenha: vi.fn(), excluirConta: vi.fn() }));

vi.mock("../Services/AuthService", async (original) => ({ ...(await original<typeof import("../Services/AuthService")>()), pedirRecuperacaoSenha: vi.fn() }));

const ANA = { id: 1, nome: "Ana Souza", dataNascimento: "1998-05-10", email: "ana@exemplo.test", emailConfirmado: true };

const nome = () => screen.getByLabelText("Nome");
const senha = () => within(screen.getByRole("form", { name: "Trocar o e-mail" })).getByLabelText("Senha atual");
const novoEmail = () => screen.getByLabelText("Novo e-mail");

function LoginFalso() {
  return <p>login: {(useLocation().state as { mensagem?: string } | null)?.mensagem}</p>;
}

function Endereco() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(-1)}>
      Voltar de {pathname + search}
    </button>
  );
}

const naRota = (tela: ReactElement, endereco = "/perfil") => (
  <MemoryRouter initialEntries={[endereco]}>
    <Endereco />
    <Routes>
      <Route path="/perfil" element={tela} />
      <Route path="/login" element={<LoginFalso />} />
    </Routes>
  </MemoryRouter>
);

async function renderizar(endereco?: string) {
  render(naRota(<Perfil />, endereco));
  await screen.findByDisplayValue("Ana Souza");
}

const secao = (titulo: string) => screen.getByRole("tab", { name: titulo });
const abrirSecao = (titulo: string) => userEvent.click(secao(titulo));

async function pedirTroca() {
  await abrirSecao("E-mail");
  await userEvent.type(novoEmail(), "nova@exemplo.test");
  await userEvent.type(senha(), "senha1234");
  await userEvent.click(screen.getByRole("button", { name: "Enviar link de confirmação" }));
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

    expect(screen.getByLabelText("Data de nascimento (opcional)")).toHaveValue("1998-05-10");
    const conta = within(screen.getByTestId("identificacao"));
    expect(conta.getByText("AS")).toBeInTheDocument();
    expect(conta.getByText("Ana Souza")).toBeInTheDocument();
    expect(conta.getByText("ana@exemplo.test")).toBeInTheDocument();
  });

  it("sem o nome, marca o campo e não salva", async () => {
    await renderizar();
    await userEvent.clear(nome());
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(nome()).toBeInvalid();
    expect(nome()).toHaveFocus();
    expect(atualizarUsuario).not.toHaveBeenCalled();
  });

  it("tem Voltar no topo", async () => {
    await renderizar();
    expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument();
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
    render(<StrictMode>{naRota(<Perfil />)}</StrictMode>);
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
    expect(toast.success).toHaveBeenCalledWith("Dados salvos.");
    expect(nome()).toHaveValue("Ana Lima");
  });

  it("salva sem a data de nascimento", async () => {
    vi.mocked(atualizarUsuario).mockResolvedValue({ ...ANA, dataNascimento: null });
    await renderizar();
    await userEvent.clear(screen.getByLabelText("Data de nascimento (opcional)"));
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(atualizarUsuario).toHaveBeenCalledWith({ nome: "Ana Souza", dataNascimento: null });
    expect(toast.success).toHaveBeenCalledWith("Dados salvos.");
  });

  it("mostra o motivo quando a API recusa o nome", async () => {
    vi.mocked(atualizarUsuario).mockRejectedValue(erroDaApi(400, "O nome do usuário deve ter entre 3 e 60 caracteres."));
    await renderizar();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(screen.getByRole("alert")).toHaveTextContent("O nome do usuário deve ter entre 3 e 60 caracteres.");
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("pede a troca, explica que falta o link e continua mostrando o e-mail atual", async () => {
    vi.mocked(pedirTrocaDeEmail).mockResolvedValue();
    await renderizar();
    await pedirTroca();

    expect(pedirTrocaDeEmail).toHaveBeenCalledWith("nova@exemplo.test", "senha1234");
    expect(await screen.findByRole("status")).toHaveTextContent("Enviamos um link para nova@exemplo.test.");
    expect(senha()).toHaveValue("");
    const conta = within(screen.getByTestId("identificacao"));
    expect(conta.getByText("AS")).toBeInTheDocument();
    expect(conta.getByText("Ana Souza")).toBeInTheDocument();
    expect(conta.getByText("ana@exemplo.test")).toBeInTheDocument();
  });

  it("senha errada mostra o motivo, limpa só a senha e deixa tentar de novo", async () => {
    vi.mocked(pedirTrocaDeEmail).mockRejectedValue(erroDaApi(400, "Senha incorreta."));
    await renderizar();
    await pedirTroca();

    expect(await screen.findByRole("alert")).toHaveTextContent("Senha incorreta.");
    expect(senha()).toHaveValue("");
    expect(novoEmail()).toHaveValue("nova@exemplo.test");
    expect(screen.getByRole("button", { name: "Enviar link de confirmação" })).toBeEnabled();
  });

  it("sem conseguir carregar, avisa e não deixa salvar por cima", async () => {
    vi.mocked(getUsuarioLogado).mockRejectedValue(new Error("rede"));
    render(naRota(<Perfil />));

    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível carregar o seu perfil.");
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeInTheDocument();
    expect(toast.error).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();
    await abrirSecao("E-mail");
    expect(screen.getByRole("button", { name: "Enviar link de confirmação" })).toBeDisabled();
  });
});

describe("Perfil: próxima fatura", () => {
  const opcao = () => screen.getByRole("switch", { name: "Abrir no próximo mês quando as faturas deste mês vencerem" });

  it("começa desligada e, ao ligar, grava na conta e neste navegador", async () => {
    entrarNaConta("1");
    vi.mocked(salvarMostrarProximaFatura).mockResolvedValue();
    await renderizar("/perfil?secao=cartoes");
    expect(opcao()).not.toBeChecked();

    await userEvent.click(opcao());

    expect(opcao()).toBeChecked();
    expect(salvarMostrarProximaFatura).toHaveBeenCalledExactlyOnceWith(true);
    await vi.waitFor(() => expect(lerUltimosDados("preferencias")).toMatchObject({ mostrarProximaFatura: true }));
  });

  it("mostra a escolha da conta", async () => {
    vi.mocked(getUsuarioLogado).mockResolvedValue({ ...ANA, mostrarProximaFatura: true });
    await renderizar("/perfil?secao=cartoes");

    expect(opcao()).toBeChecked();
  });

  it("volta ao que era e avisa se não gravar", async () => {
    entrarNaConta("1");
    vi.mocked(salvarMostrarProximaFatura).mockRejectedValue(new Error("fora do ar"));
    await renderizar("/perfil?secao=cartoes");

    await userEvent.click(opcao());

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Não foi possível salvar. Tente de novo."));
    expect(opcao()).not.toBeChecked();
    expect(lerUltimosDados("preferencias")).toBeNull();
  });

  it("um clique durante o envio não manda outro", async () => {
    let terminar!: () => void;
    vi.mocked(salvarMostrarProximaFatura).mockReturnValue(new Promise((resolve) => (terminar = resolve)));
    await renderizar("/perfil?secao=cartoes");

    await userEvent.click(opcao());
    await userEvent.click(opcao());
    expect(opcao()).toBeChecked();
    await act(async () => terminar());

    expect(salvarMostrarProximaFatura).toHaveBeenCalledTimes(1);
  });
});

describe("Perfil: moeda", () => {
  const campoMoeda = () => screen.getByRole("combobox", { name: "Moeda" });

  it("começa no real e, ao escolher outra, grava na conta e troca a tela", async () => {
    vi.mocked(salvarMoeda).mockResolvedValue();
    await renderizar("/perfil?secao=moeda");
    expect(campoMoeda()).toHaveValue("BRL");
    expect(screen.getByText(/Muda só o símbolo\. Os valores lançados não são convertidos\./)).toBeInTheDocument();

    await userEvent.selectOptions(campoMoeda(), "Dólar americano (USD)");

    expect(salvarMoeda).toHaveBeenCalledExactlyOnceWith("USD");
    expect(moedaAtual()).toBe("USD");
    await vi.waitFor(() => expect(campoMoeda()).toHaveValue("USD"));
  });

  it("mostra a moeda da tela", async () => {
    definirMoeda("EUR");
    await renderizar("/perfil?secao=moeda");

    expect(campoMoeda()).toHaveValue("EUR");
  });

  it("volta ao que era e avisa se não gravar", async () => {
    vi.mocked(salvarMoeda).mockRejectedValue(new Error("fora do ar"));
    await renderizar("/perfil?secao=moeda");

    await userEvent.selectOptions(campoMoeda(), "Euro (EUR)");

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Não foi possível salvar. Tente de novo."));
    expect(campoMoeda()).toHaveValue("BRL");
    expect(moedaAtual()).toBe("BRL");
  });
});

describe("Perfil: lembrete da fatura", () => {
  const opcao = () => screen.getByRole("switch", { name: "Avisar por e-mail 3 dias antes de pagar a fatura" });

  it("começa ligado e, ao desligar, grava na conta", async () => {
    vi.mocked(salvarLembreteVencimento).mockResolvedValue();
    await renderizar("/perfil?secao=cartoes");
    expect(opcao()).toBeChecked();
    expect(screen.getByText(/Vai para ana@exemplo\.test quando a fatura tem algo a pagar/)).toBeInTheDocument();

    await userEvent.click(opcao());

    expect(opcao()).not.toBeChecked();
    expect(salvarLembreteVencimento).toHaveBeenCalledExactlyOnceWith(false);
  });

  it("mostra a escolha da conta", async () => {
    vi.mocked(getUsuarioLogado).mockResolvedValue({ ...ANA, lembreteVencimento: false });
    await renderizar("/perfil?secao=cartoes");

    expect(opcao()).not.toBeChecked();
  });

  it("volta ao que era e avisa se não gravar", async () => {
    vi.mocked(salvarLembreteVencimento).mockRejectedValue(new Error("fora do ar"));
    await renderizar("/perfil?secao=cartoes");

    await userEvent.click(opcao());

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Não foi possível salvar. Tente de novo."));
    expect(opcao()).toBeChecked();
  });
});

describe("Perfil: trocar a senha", () => {
  async function trocar(nova: string, confirmacao: string) {
    await abrirSecao("Senha");
    const form = within(screen.getByRole("form", { name: "Trocar a senha" }));
    await userEvent.type(form.getByLabelText("Senha atual"), "senha1234");
    await userEvent.type(form.getByLabelText("Nova senha"), nova);
    await userEvent.type(form.getByLabelText("Confirme a nova senha"), confirmacao);
    await userEvent.click(form.getByRole("button", { name: "Trocar senha" }));
  }

  it("troca, encerra a sessão e volta para o login", async () => {
    entrarNaConta("1");
    vi.mocked(trocarSenha).mockResolvedValue();
    await renderizar();
    await trocar("senhaNova123", "senhaNova123");

    expect(await screen.findByText("login: Senha alterada. Entre com a nova senha.")).toBeInTheDocument();
    expect(trocarSenha).toHaveBeenCalledWith("senha1234", "senhaNova123");
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("confirmação diferente não envia o pedido", async () => {
    await renderizar();
    await trocar("senhaNova123", "senhaNova124");

    expect(screen.getByLabelText("Confirme a nova senha")).toHaveAccessibleDescription("As duas senhas estão diferentes. Digite a mesma nas duas caixas.");
    expect(trocarSenha).not.toHaveBeenCalled();
  });

  it("senha errada mostra o motivo e continua na tela", async () => {
    entrarNaConta("1");
    vi.mocked(trocarSenha).mockRejectedValue(erroDaApi(400, "Senha incorreta."));
    await renderizar();
    await trocar("senhaNova123", "senhaNova123");

    expect(await screen.findByRole("alert")).toHaveTextContent("Senha incorreta.");
    expect(localStorage.getItem("token")).not.toBeNull();
  });
});

describe("Perfil: excluir a conta", () => {
  async function abrir() {
    entrarNaConta("1");
    await renderizar();
    await abrirSecao("Excluir a conta");
    await userEvent.click(screen.getByRole("button", { name: "Excluir conta" }));
    return within(screen.getByRole("dialog", { name: "Excluir a sua conta?" }));
  }

  it.each(["Cancelar", "Esc"])("desistir com %s não exclui nada", async (como) => {
    const modal = await abrir();
    if (como === "Esc") await userEvent.keyboard("{Escape}");
    else await userEvent.click(modal.getByRole("button", { name: "Cancelar" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(excluirConta).not.toHaveBeenCalled();
  });

  it("senha errada mostra o motivo e mantém a sessão", async () => {
    vi.mocked(excluirConta).mockRejectedValue(erroDaApi(400, "Senha incorreta."));
    const modal = await abrir();
    await userEvent.type(modal.getByLabelText("Digite a sua senha para confirmar"), "errada123");
    await userEvent.click(modal.getByRole("button", { name: "Excluir minha conta" }));

    expect(await modal.findByRole("alert")).toHaveTextContent("Senha incorreta.");
    expect(localStorage.getItem("token")).not.toBeNull();
  });

  it("com a senha certa, exclui, limpa o navegador e avisa no login", async () => {
    vi.mocked(excluirConta).mockResolvedValue();
    const modal = await abrir();
    entrarNaConta("1");
    guardarSimulacao({ ...PADRAO, anos: 10 });
    await userEvent.type(modal.getByLabelText("Digite a sua senha para confirmar"), "senha1234");
    await userEvent.click(modal.getByRole("button", { name: "Excluir minha conta" }));

    expect(await screen.findByText("login: Sua conta e os seus dados foram excluídos.")).toBeInTheDocument();
    expect(excluirConta).toHaveBeenCalledWith("senha1234");
    expect(localStorage.getItem("token")).toBeNull();
    entrarNaConta("1");
    expect(lerSimulacao()).toEqual(PADRAO);
  });
});

describe("Perfil: seções", () => {
  const painelAberto = () => screen.getByRole("tabpanel");

  it("abre em Dados pessoais e mostra só a seção escolhida", async () => {
    await renderizar();
    expect(painelAberto()).toHaveAccessibleName("Dados pessoais");

    await abrirSecao("Senha");

    expect(painelAberto()).toHaveAccessibleName("Senha");
    expect(within(painelAberto()).getByRole("form", { name: "Trocar a senha" })).toBeInTheDocument();
    expect(nome()).not.toBeVisible();
  });

  it("guarda a seção no endereço, e o Voltar abre a anterior", async () => {
    await renderizar();
    await abrirSecao("Senha");
    await abrirSecao("E-mail");

    await userEvent.click(screen.getByRole("button", { name: "Voltar de /perfil?secao=email" }));

    expect(screen.getByRole("button", { name: "Voltar de /perfil?secao=senha" })).toBeInTheDocument();
    expect(painelAberto()).toHaveAccessibleName("Senha");
  });

  it("abre direto na seção do endereço", async () => {
    await renderizar("/perfil?secao=excluir");
    expect(painelAberto()).toHaveAccessibleName("Excluir a conta");
  });

  it("com uma seção que não existe, abre em Dados pessoais", async () => {
    await renderizar("/perfil?secao=nada");
    expect(painelAberto()).toHaveAccessibleName("Dados pessoais");
  });

  it("trocar de seção não apaga o que foi digitado", async () => {
    await renderizar();
    await userEvent.type(nome(), " Lima");
    await abrirSecao("Cartões");
    await abrirSecao("Dados pessoais");

    expect(nome()).toHaveValue("Ana Souza Lima");
  });
});

describe("Perfil: conta sem senha", () => {
  beforeEach(() => vi.mocked(getUsuarioLogado).mockResolvedValue({ ...ANA, temSenha: false }));

  it.each(["E-mail", "Senha", "Excluir a conta"])("em %s, pede para criar a senha e manda o link", async (titulo) => {
    vi.mocked(pedirRecuperacaoSenha).mockResolvedValue("ok");
    await renderizar();
    await abrirSecao(titulo);

    expect(screen.queryByLabelText("Senha atual")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Excluir conta" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Criar senha" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Enviamos um link para ana@exemplo.test.");
    expect(pedirRecuperacaoSenha).toHaveBeenCalledExactlyOnceWith("ana@exemplo.test");
  });

  it("mostra o motivo se o link não sair", async () => {
    vi.mocked(pedirRecuperacaoSenha).mockRejectedValue(erroDaApi(429, "Muitas tentativas."));
    await renderizar();
    await abrirSecao("Senha");
    await userEvent.click(screen.getByRole("button", { name: "Criar senha" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Muitas tentativas.");
    expect(screen.getByRole("button", { name: "Criar senha" })).toBeEnabled();
  });
});
