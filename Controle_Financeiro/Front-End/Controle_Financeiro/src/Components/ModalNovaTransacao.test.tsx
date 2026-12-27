import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ModalNovaTransacao } from "./ModalNovaTransacao";
import { criarTransacao } from "../Services/TransacaoService";
import { criarCompraParcelada } from "../Services/CompraParceladaService";
import { criarRecorrencia } from "../Services/RecorrenciaService";
import { consultarCategoria } from "../Services/CategoriaService";
import { consultarCartoes } from "../Services/CartaoService";
import { Finalidade } from "../Types/Finalidade";
import { erroDaApi } from "../test/erroDaApi";

vi.mock("../Services/TransacaoService", () => ({ criarTransacao: vi.fn() }));
vi.mock("../Services/CompraParceladaService", () => ({ criarCompraParcelada: vi.fn() }));
vi.mock("../Services/RecorrenciaService", () => ({ criarRecorrencia: vi.fn() }));
vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn() }));
vi.mock("../Services/CartaoService", () => ({ consultarCartoes: vi.fn() }));

const onCriou = vi.fn();

function Tela({ dia }: { dia?: string }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button onClick={() => setAberto(true)}>Abrir</button>
      <ModalNovaTransacao aberto={aberto} dia={dia} onFechar={() => setAberto(false)} onCriou={onCriou} />
    </>
  );
}

const modal = () => screen.queryByRole("dialog", { name: "Nova transação" });

async function abrir() {
  const user = userEvent.setup();
  render(<Tela />);
  await user.click(screen.getByRole("button", { name: "Abrir" }));
  return user;
}

async function preencherReceita(user: ReturnType<typeof userEvent.setup>) {
  const dentro = within(modal()!);
  await user.type(dentro.getByLabelText("Descrição"), "Freela");
  await user.type(dentro.getByLabelText("Valor total"), "1500,50");
  await user.clear(dentro.getByLabelText(/Data/));
  await user.type(dentro.getByLabelText(/Data/), "2026-11-20");
  await user.selectOptions(dentro.getByLabelText("Tipo"), "receita");
  await dentro.findByRole("option", { name: "Salário" });
  await user.selectOptions(dentro.getByLabelText("Categoria"), "1");
}

beforeEach(() => {
  vi.mocked(criarTransacao).mockResolvedValue(undefined as never);
  vi.mocked(criarCompraParcelada).mockResolvedValue(undefined as never);
  vi.mocked(criarRecorrencia).mockResolvedValue(undefined as never);
  vi.mocked(consultarCategoria).mockResolvedValue([
    { id: 1, descricao: "Salário", finalidade: Finalidade.Receita },
    { id: 2, descricao: "Mercado", finalidade: Finalidade.Despesa },
  ]);
  vi.mocked(consultarCartoes).mockResolvedValue([{ id: 10, nome: "Nubank", imagem: "", diaFechamento: 10, diaVencimento: 17 }]);
});

afterEach(() => vi.clearAllMocks());

describe("ModalNovaTransacao", () => {
  it("mostra as categorias do tipo na ordem da API, com Outros no fim", async () => {
    vi.mocked(consultarCategoria).mockResolvedValue([
      { id: 3, descricao: "Mercado", finalidade: Finalidade.Despesa },
      { id: 4, descricao: "Viagens", finalidade: Finalidade.Despesa },
      { id: 2, descricao: "Outros", finalidade: Finalidade.Despesa },
      { id: 1, descricao: "Salário", finalidade: Finalidade.Receita },
    ]);
    const user = await abrir();
    await user.selectOptions(within(modal()!).getByLabelText("Tipo"), "despesa");
    await within(modal()!).findByRole("option", { name: "Mercado" });

    const opcoes = within(within(modal()!).getByLabelText("Categoria")).getAllByRole("option").map((opcao) => opcao.textContent);

    expect(opcoes.slice(-3)).toEqual(["Mercado", "Viagens", "Outros"]);
    expect(opcoes).not.toContain("Salário");
  });

  it("fechado não aparece nem busca dados", () => {
    render(<Tela />);

    expect(modal()).not.toBeInTheDocument();
    expect(consultarCategoria).not.toHaveBeenCalled();
    expect(consultarCartoes).not.toHaveBeenCalled();
  });

  it("cadastra uma transação, fecha, avisa e reabre com o formulário limpo", async () => {
    const user = await abrir();
    await preencherReceita(user);
    await user.click(screen.getByRole("button", { name: "Criar Transação" }));

    await vi.waitFor(() => expect(modal()).not.toBeInTheDocument());
    expect(criarTransacao).toHaveBeenCalledWith({
      descricao: "Freela",
      valor: 1500.5,
      tipo: 1,
      categoriaId: 1,
      data: "2026-11-20",
      cartaoId: null,
    });
    expect(onCriou).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Abrir" }));
    expect(screen.getByLabelText("Descrição")).toHaveValue("");
    expect(screen.getByLabelText("Valor total")).toHaveValue("");
  });

  it.each([
    ["1.200", 1200],
    ["1.200,50", 1200.5],
    ["1200.50", 1200.5],
  ])("lê o valor %s como %d", async (digitado, valor) => {
    const user = await abrir();
    await preencherReceita(user);
    await user.clear(screen.getByLabelText("Valor total"));
    await user.type(screen.getByLabelText("Valor total"), digitado);
    await user.click(screen.getByRole("button", { name: "Criar Transação" }));

    await vi.waitFor(() => expect(criarTransacao).toHaveBeenCalledWith(expect.objectContaining({ valor })));
  });

  it("recusa um texto que não é valor", async () => {
    const erro = vi.spyOn(toast, "error");
    const user = await abrir();
    await preencherReceita(user);
    await user.clear(screen.getByLabelText("Valor total"));
    await user.type(screen.getByLabelText("Valor total"), "12.00.0");
    await user.click(screen.getByRole("button", { name: "Criar Transação" }));

    expect(erro).toHaveBeenLastCalledWith("Informe um valor válido.");
    expect(criarTransacao).not.toHaveBeenCalled();
  });

  it("cadastra uma compra parcelada no cartão", async () => {
    const user = await abrir();
    const dentro = within(modal()!);
    await user.type(dentro.getByLabelText("Descrição"), "Geladeira");
    await user.type(dentro.getByLabelText("Valor total"), "3.200");
    await user.clear(dentro.getByLabelText(/Data/));
    await user.type(dentro.getByLabelText(/Data/), "2026-11-20");
    await user.selectOptions(dentro.getByLabelText("Tipo"), "despesa");
    await user.click(within(dentro.getByRole("group", { name: "Como você pagou?" })).getByRole("button", { name: "Cartão de crédito" }));
    await dentro.findByRole("option", { name: "Nubank" });
    await user.selectOptions(dentro.getByLabelText("Cartão de crédito", { selector: "select" }), "10");
    await user.selectOptions(dentro.getByLabelText("Parcelas"), "8");
    await user.selectOptions(dentro.getByLabelText("Categoria"), "2");
    expect(dentro.getByText(/^R\$\s400,00$/)).toBeInTheDocument();
    await user.click(dentro.getByRole("button", { name: "Criar Compra Parcelada" }));

    await vi.waitFor(() => expect(modal()).not.toBeInTheDocument());
    expect(criarCompraParcelada).toHaveBeenCalledWith({
      descricao: "Geladeira",
      valorTotal: 3200,
      quantidadeParcelas: 8,
      dataCompra: "2026-11-20",
      cartaoId: 10,
      categoriaId: 2,
    });
    expect(criarTransacao).not.toHaveBeenCalled();
    expect(onCriou).toHaveBeenCalledTimes(1);
  });

  it("fecha com Esc logo ao abrir, sem cadastrar", async () => {
    const user = await abrir();
    await user.keyboard("{Escape}");

    expect(modal()).not.toBeInTheDocument();
    expect(criarTransacao).not.toHaveBeenCalled();
    expect(onCriou).not.toHaveBeenCalled();
  });

  it("fecha pelo X sem cadastrar e mantém o que foi digitado ao reabrir", async () => {
    const user = await abrir();
    await user.type(screen.getByLabelText("Descrição"), "Rascunho");
    await user.click(screen.getByRole("button", { name: "Fechar cadastro" }));
    expect(modal()).not.toBeInTheDocument();
    expect(criarTransacao).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Abrir" }));
    expect(screen.getByLabelText("Descrição")).toHaveValue("Rascunho");
  });

  it("continua aberto com os dados quando a API falha", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(criarTransacao).mockRejectedValue(new Error("falhou"));
    const user = await abrir();
    await preencherReceita(user);
    await user.click(screen.getByRole("button", { name: "Criar Transação" }));

    await vi.waitFor(() => expect(screen.getByRole("button", { name: "Criar Transação" })).toBeEnabled());
    expect(criarTransacao).toHaveBeenCalled();
    expect(modal()).toBeInTheDocument();
    expect(screen.getByLabelText("Descrição")).toHaveValue("Freela");
    expect(onCriou).not.toHaveBeenCalled();
  });
});

describe("ModalNovaTransacao: repetir todo mês", () => {
  // Hoje: 23/12/2026.
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 23, 12, 0, 0));
  });

  afterEach(() => vi.useRealTimers());

  it("cria a recorrência e avisa antes quantos meses serão lançados", async () => {
    const user = await abrir();
    await preencherReceita(user);
    expect(screen.queryByLabelText("Até (opcional)")).not.toBeInTheDocument();

    await user.click(screen.getByRole("switch", { name: "Repetir todo mês" }));
    expect(screen.getByText("Entra sozinha todo dia 20. As 2 de 20/11/2026 a 20/12/2026 são lançadas agora.")).toBeInTheDocument();
    expect(screen.getByLabelText("Valor por mês")).toHaveValue("1500,50");
    await user.selectOptions(screen.getByLabelText("Até (opcional)"), "dezembro de 2027");
    await user.click(screen.getByRole("button", { name: "Criar Transação" }));

    await vi.waitFor(() => expect(modal()).not.toBeInTheDocument());
    expect(criarRecorrencia).toHaveBeenCalledWith({
      descricao: "Freela",
      valor: 1500.5,
      tipo: 1,
      categoriaId: 1,
      cartaoId: null,
      data: "2026-11-20",
      mesFinal: "2027-12-01",
    });
    expect(criarTransacao).not.toHaveBeenCalled();
    expect(onCriou).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Abrir" }));
    expect(screen.getByRole("switch", { name: "Repetir todo mês" })).not.toBeChecked();
  });

  it("sem mês final manda null, e a despesa no cartão leva o cartão", async () => {
    const user = await abrir();
    const dentro = within(modal()!);
    await user.type(dentro.getByLabelText("Descrição"), "Streaming");
    await user.type(dentro.getByLabelText("Valor total"), "39,90");
    await user.clear(dentro.getByLabelText(/Data/));
    await user.type(dentro.getByLabelText(/Data/), "2027-01-20");
    await user.selectOptions(dentro.getByLabelText("Tipo"), "despesa");
    await user.click(dentro.getByRole("button", { name: "Cartão de crédito" }));
    await dentro.findByRole("option", { name: "Nubank" });
    await user.selectOptions(dentro.getByLabelText("Cartão de crédito", { selector: "select" }), "10");
    await user.selectOptions(dentro.getByLabelText("Categoria"), "2");
    await user.click(dentro.getByRole("switch", { name: "Repetir todo mês" }));
    expect(dentro.getByText("Entra sozinha todo dia 20, a partir de 20/01/2027.")).toBeInTheDocument();
    await user.click(dentro.getByRole("button", { name: "Criar Transação" }));

    await vi.waitFor(() => expect(criarRecorrencia).toHaveBeenCalledWith(expect.objectContaining({ cartaoId: 10, data: "2027-01-20", mesFinal: null })));
  });

  it("não aparece em compra parcelada, mesmo ligada antes", async () => {
    const user = await abrir();
    const dentro = within(modal()!);
    await user.type(dentro.getByLabelText("Descrição"), "Geladeira");
    await user.type(dentro.getByLabelText("Valor total"), "3.200");
    await user.clear(dentro.getByLabelText(/Data/));
    await user.type(dentro.getByLabelText(/Data/), "2026-11-20");
    await user.click(dentro.getByRole("switch", { name: "Repetir todo mês" }));
    await user.selectOptions(dentro.getByLabelText("Tipo"), "despesa");
    await user.click(dentro.getByRole("button", { name: "Cartão de crédito" }));
    await dentro.findByRole("option", { name: "Nubank" });
    await user.selectOptions(dentro.getByLabelText("Cartão de crédito", { selector: "select" }), "10");
    await user.selectOptions(dentro.getByLabelText("Categoria"), "2");
    await user.selectOptions(dentro.getByLabelText("Parcelas"), "8");

    expect(dentro.queryByRole("switch", { name: "Repetir todo mês" })).not.toBeInTheDocument();
    await user.click(dentro.getByRole("button", { name: "Criar Compra Parcelada" }));

    await vi.waitFor(() => expect(criarCompraParcelada).toHaveBeenCalled());
    expect(criarRecorrencia).not.toHaveBeenCalled();
  });
});

describe("ModalNovaTransacao: limites da API", () => {
  it("mostra a mensagem da API ao chegar no limite de transações e continua aberto", async () => {
    const limite = "Você chegou ao limite de 10.000 transações. Exclua alguma para criar outra.";
    const erro = vi.spyOn(toast, "error");
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(criarTransacao).mockRejectedValue(erroDaApi(409, limite));
    const user = await abrir();
    await preencherReceita(user);
    await user.click(screen.getByRole("button", { name: "Criar Transação" }));

    await vi.waitFor(() => expect(erro).toHaveBeenLastCalledWith(limite));
    expect(modal()).toBeInTheDocument();
  });

  it("explica o limite quando as opções do formulário não carregam", async () => {
    const MUITAS_ACOES = "Muitas ações em pouco tempo. Aguarde um minuto e tente de novo.";
    const erro = vi.spyOn(toast, "error");
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(consultarCategoria).mockRejectedValue(erroDaApi(429, MUITAS_ACOES));
    await abrir();

    await vi.waitFor(() => expect(erro).toHaveBeenLastCalledWith(MUITAS_ACOES));
  });
});

describe("ModalNovaTransacao: data, Enter e parcelas", () => {
  it("abre com a data de hoje, e abrir de novo esquece a data digitada", async () => {
    const user = await abrir();
    const hoje = dayjs().format("YYYY-MM-DD");
    expect(screen.getByLabelText(/Data/)).toHaveValue(hoje);

    await user.clear(screen.getByLabelText(/Data/));
    await user.type(screen.getByLabelText(/Data/), "2026-11-20");
    expect(screen.getByLabelText(/Data/)).toHaveValue("2026-11-20");

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Abrir" }));
    expect(screen.getByLabelText(/Data/)).toHaveValue(hoje);
  });

  it("abre com o dia escolhido no calendário", async () => {
    render(<Tela dia="2026-11-10" />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
    expect(screen.getByLabelText(/Data/)).toHaveValue("2026-11-10");
  });

  it("Enter num campo salva uma única vez", async () => {
    vi.mocked(criarTransacao).mockReturnValue(new Promise(() => {}) as never);
    const user = await abrir();
    await preencherReceita(user);

    await user.type(screen.getByLabelText("Valor total"), "{Enter}{Enter}");
    expect(criarTransacao).toHaveBeenCalledTimes(1);
  });

  it("Enter com um campo faltando avisa e não salva", async () => {
    const erro = vi.spyOn(toast, "error");
    const user = await abrir();
    await user.type(screen.getByLabelText("Descrição"), "Freela{Enter}");
    expect(erro).toHaveBeenCalledWith("Preencha todos os campos obrigatórios.");
    expect(criarTransacao).not.toHaveBeenCalled();
  });

  it("aceita uma compra em 48 parcelas, e oferece até 60", async () => {
    const user = await abrir();
    await user.type(screen.getByLabelText("Descrição"), "Moto");
    await user.type(screen.getByLabelText("Valor total"), "4800");
    await user.selectOptions(screen.getByLabelText("Tipo"), "despesa");
    await user.click(screen.getByRole("button", { name: "Cartão de crédito" }));
    await user.selectOptions(screen.getByLabelText(/Cartão/, { selector: "select" }), "10");
    expect(screen.getByRole("option", { name: "60x" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/Parcelas/), "48");
    await user.selectOptions(screen.getByLabelText(/Categoria/), "2");
    await user.click(screen.getByRole("button", { name: "Criar Compra Parcelada" }));

    expect(criarCompraParcelada).toHaveBeenCalledWith(expect.objectContaining({ quantidadeParcelas: 48 }));
  });
});
