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
  await user.type(dentro.getByLabelText("Valor"), "1500,50");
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
    await user.click(screen.getByRole("button", { name: "Salvar transação" }));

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
    expect(screen.getByLabelText("Valor")).toHaveValue("");
  });

  it("digitar 120000 mostra R$ 1.200,00 e grava 1200", async () => {
    const user = await abrir();
    await preencherReceita(user);
    await user.clear(screen.getByLabelText("Valor"));
    await user.type(screen.getByLabelText("Valor"), "120000");
    expect(screen.getByLabelText("Valor")).toHaveValue("R$ 1.200,00");
    await user.click(screen.getByRole("button", { name: "Salvar transação" }));

    await vi.waitFor(() => expect(criarTransacao).toHaveBeenCalledWith(expect.objectContaining({ valor: 1200 })));
  });

  it.each([
    ["1.200,50", 1200.5],
    ["1200,50", 1200.5],
    ["1200.50", 1200.5],
  ])("lê o valor colado %s como %d", async (colado, valor) => {
    const user = await abrir();
    await preencherReceita(user);
    await user.clear(screen.getByLabelText("Valor"));
    await user.click(screen.getByLabelText("Valor"));
    await user.paste(colado);
    expect(screen.getByLabelText("Valor")).toHaveValue("R$ 1.200,50");
    await user.click(screen.getByRole("button", { name: "Salvar transação" }));

    await vi.waitFor(() => expect(criarTransacao).toHaveBeenCalledWith(expect.objectContaining({ valor })));
  });

  it("ignora letras e, vazio, marca o campo e não salva", async () => {
    const user = await abrir();
    await preencherReceita(user);
    await user.clear(screen.getByLabelText("Valor"));
    await user.type(screen.getByLabelText("Valor"), "abc");
    expect(screen.getByLabelText("Valor")).toHaveValue("");
    await user.click(screen.getByRole("button", { name: "Salvar transação" }));

    expect(screen.getByLabelText("Valor")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Valor")).toHaveAccessibleDescription("Escreva o valor.");
    expect(screen.getByLabelText("Valor")).toHaveFocus();
    expect(criarTransacao).not.toHaveBeenCalled();
  });

  it("cadastra uma compra parcelada no cartão", async () => {
    const user = await abrir();
    const dentro = within(modal()!);
    await user.type(dentro.getByLabelText("Descrição"), "Geladeira");
    await user.type(dentro.getByLabelText("Valor"), "320000");
    await user.clear(dentro.getByLabelText(/Data/));
    await user.type(dentro.getByLabelText(/Data/), "2026-11-20");
    await user.selectOptions(dentro.getByLabelText("Tipo"), "despesa");
    await user.click(within(dentro.getByRole("group", { name: "Como você pagou?" })).getByRole("button", { name: "Cartão de crédito" }));
    await dentro.findByRole("option", { name: "Nubank" });
    await user.selectOptions(dentro.getByLabelText("Cartão de crédito", { selector: "select" }), "10");
    await user.selectOptions(dentro.getByLabelText("Parcelas"), "8");
    await user.selectOptions(dentro.getByLabelText("Categoria"), "2");
    expect(dentro.getByText(/^R\$\s400,00$/)).toBeInTheDocument();
    await user.click(dentro.getByRole("button", { name: "Salvar compra parcelada" }));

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
    await user.click(screen.getByRole("button", { name: "Fechar" }));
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
    await user.click(screen.getByRole("button", { name: "Salvar transação" }));

    await vi.waitFor(() => expect(screen.getByRole("button", { name: "Salvar transação" })).toBeEnabled());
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
    expect(screen.queryByLabelText("Repetir até (opcional)")).not.toBeInTheDocument();

    await user.click(screen.getByRole("switch", { name: "Repetir todo mês" }));
    expect(screen.getByText("Entra sozinha todo dia 20. As 2 que já passaram, de 20/11/2026 a 20/12/2026, entram agora.")).toBeInTheDocument();
    expect(screen.getByLabelText("Valor por mês")).toHaveValue("R$ 1.500,50");
    await user.selectOptions(screen.getByLabelText("Repetir até (opcional)"), "dezembro de 2027");
    await user.click(screen.getByRole("button", { name: "Salvar transação" }));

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
    await user.type(dentro.getByLabelText("Valor"), "39,90");
    await user.clear(dentro.getByLabelText(/Data/));
    await user.type(dentro.getByLabelText(/Data/), "2027-01-20");
    await user.selectOptions(dentro.getByLabelText("Tipo"), "despesa");
    await user.click(dentro.getByRole("button", { name: "Cartão de crédito" }));
    await dentro.findByRole("option", { name: "Nubank" });
    await user.selectOptions(dentro.getByLabelText("Cartão de crédito", { selector: "select" }), "10");
    await user.selectOptions(dentro.getByLabelText("Categoria"), "2");
    await user.click(dentro.getByRole("switch", { name: "Repetir todo mês" }));
    expect(dentro.getByText("Entra sozinha todo dia 20, a partir de 20/01/2027.")).toBeInTheDocument();
    await user.click(dentro.getByRole("button", { name: "Salvar transação" }));

    await vi.waitFor(() => expect(criarRecorrencia).toHaveBeenCalledWith(expect.objectContaining({ cartaoId: 10, data: "2027-01-20", mesFinal: null })));
  });

  it("não aparece em compra parcelada, mesmo ligada antes", async () => {
    const user = await abrir();
    const dentro = within(modal()!);
    await user.type(dentro.getByLabelText("Descrição"), "Geladeira");
    await user.type(dentro.getByLabelText("Valor"), "320000");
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
    await user.click(dentro.getByRole("button", { name: "Salvar compra parcelada" }));

    await vi.waitFor(() => expect(criarCompraParcelada).toHaveBeenCalled());
    expect(criarRecorrencia).not.toHaveBeenCalled();
  });
});

describe("ModalNovaTransacao: Cancelar", () => {
  it("com algo digitado, pergunta, e Descartar fecha e deixa vazia para a próxima vez", async () => {
    const user = await abrir();
    await user.type(screen.getByLabelText("Descrição"), "Padaria");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    await user.click(screen.getByRole("button", { name: "Continuar editando" }));
    expect(screen.getByLabelText("Descrição")).toHaveValue("Padaria");

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(modal()).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Abrir" }));
    expect(screen.getByLabelText("Descrição")).toHaveValue("");
  });

  it("sem nada digitado, fecha sem perguntar; o X guarda o que foi digitado", async () => {
    const user = await abrir();
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(modal()).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Abrir" }));
    await user.type(screen.getByLabelText("Descrição"), "Padaria");
    await user.click(screen.getByRole("button", { name: /^Fechar/ }));
    await user.click(screen.getByRole("button", { name: "Abrir" }));
    expect(screen.getByLabelText("Descrição")).toHaveValue("Padaria");
  });
});

describe("ModalNovaTransacao: limites da API", () => {
  it("mostra a mensagem da API ao chegar no limite de transações e continua aberto", async () => {
    const limite = "Você chegou ao limite de 10.000 transações. Exclua alguma para criar outra.";
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(criarTransacao).mockRejectedValue(erroDaApi(409, limite));
    const user = await abrir();
    await preencherReceita(user);
    await user.click(screen.getByRole("button", { name: "Salvar transação" }));

    await vi.waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(limite));
    expect(modal()).toBeInTheDocument();
  });

  it("explica o limite quando as opções do formulário não carregam", async () => {
    const MUITAS_ACOES = "Muitas ações em pouco tempo. Aguarde um minuto e tente de novo.";
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(consultarCategoria).mockRejectedValue(erroDaApi(429, MUITAS_ACOES));
    await abrir();

    await vi.waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(MUITAS_ACOES));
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

    await user.type(screen.getByLabelText("Valor"), "{Enter}{Enter}");
    expect(criarTransacao).toHaveBeenCalledTimes(1);
  });

  it("Enter com campos faltando marca cada um, leva o foco ao primeiro e não salva", async () => {
    const erro = vi.spyOn(toast, "error");
    const user = await abrir();
    await user.type(screen.getByLabelText("Descrição"), "Freela{Enter}");

    expect(screen.getByLabelText("Valor")).toHaveAccessibleDescription("Escreva o valor.");
    expect(screen.getByLabelText("Tipo")).toHaveAccessibleDescription("Escolha o tipo.");
    expect(screen.getByLabelText("Descrição")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByLabelText("Valor")).toHaveFocus();
    expect(erro).not.toHaveBeenCalled();
    expect(criarTransacao).not.toHaveBeenCalled();

    // Corrigir um campo tira só a marca dele.
    await user.type(screen.getByLabelText("Valor"), "1000");
    expect(screen.getByLabelText("Valor")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByLabelText("Tipo")).toHaveAttribute("aria-invalid", "true");
  });

  it("aceita uma compra em 48 parcelas, e oferece até 60", async () => {
    const user = await abrir();
    await user.type(screen.getByLabelText("Descrição"), "Moto");
    await user.type(screen.getByLabelText("Valor"), "480000");
    await user.selectOptions(screen.getByLabelText("Tipo"), "despesa");
    await user.click(screen.getByRole("button", { name: "Cartão de crédito" }));
    await user.selectOptions(screen.getByLabelText(/Cartão/, { selector: "select" }), "10");
    expect(screen.getByRole("option", { name: "60x" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/Parcelas/), "48");
    await user.selectOptions(screen.getByLabelText(/Categoria/), "2");
    await user.click(screen.getByRole("button", { name: "Salvar compra parcelada" }));

    expect(criarCompraParcelada).toHaveBeenCalledWith(expect.objectContaining({ quantidadeParcelas: 48 }));
  });
});

describe("ModalNovaTransacao: salvar e adicionar outra", () => {
  it("os dois botões têm a mesma letra e os mesmos cantos", async () => {
    await abrir();
    for (const name of ["Salvar transação", "Salvar e adicionar outra"]) expect(screen.getByRole("button", { name })).toHaveClass("rounded-lg", "text-sm", name === "Salvar transação" ? "font-semibold" : "font-semibold!");
  });

  it("grava e continua aberta com o mesmo tipo, data, pagamento e cartão, e o foco na descrição", async () => {
    const user = await abrir();
    const dentro = within(modal()!);
    await user.type(dentro.getByLabelText("Descrição"), "Padaria");
    await user.type(dentro.getByLabelText("Valor"), "1250");
    await user.clear(dentro.getByLabelText(/Data/));
    await user.type(dentro.getByLabelText(/Data/), "2026-11-20");
    await user.selectOptions(dentro.getByLabelText("Tipo"), "despesa");
    await user.click(dentro.getByRole("button", { name: "Cartão de crédito" }));
    await dentro.findByRole("option", { name: "Nubank" });
    await user.selectOptions(dentro.getByLabelText("Cartão de crédito", { selector: "select" }), "10");
    await user.selectOptions(dentro.getByLabelText("Categoria"), "2");
    await user.click(dentro.getByRole("button", { name: "Salvar e adicionar outra" }));

    await vi.waitFor(() => expect(criarTransacao).toHaveBeenCalledWith(expect.objectContaining({ descricao: "Padaria", valor: 12.5, cartaoId: 10 })));
    expect(onCriou).toHaveBeenCalledTimes(1);
    expect(modal()).toBeInTheDocument();
    await vi.waitFor(() => expect(dentro.getByLabelText("Descrição")).toHaveFocus());
    expect(dentro.getByLabelText("Descrição")).toHaveValue("");
    expect(dentro.getByLabelText("Valor")).toHaveValue("");
    expect(dentro.getByLabelText("Categoria")).toHaveValue("");
    expect(dentro.getByLabelText("Tipo")).toHaveValue("despesa");
    expect(dentro.getByLabelText(/Data/)).toHaveValue("2026-11-20");
    expect(dentro.getByRole("button", { name: "Cartão de crédito" })).toHaveClass("border-tinta");
    expect(dentro.getByLabelText("Cartão de crédito", { selector: "select" })).toHaveValue("10");
  });

  it("se a API recusa, continua com tudo que foi digitado", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(criarTransacao).mockRejectedValueOnce(erroDaApi(400, "Recusada."));
    const user = await abrir();
    await preencherReceita(user);
    await user.click(screen.getByRole("button", { name: "Salvar e adicionar outra" }));

    await vi.waitFor(() => expect(criarTransacao).toHaveBeenCalled());
    expect(screen.getByLabelText("Descrição")).toHaveValue("Freela");
    expect(screen.getByLabelText("Valor")).toHaveValue("R$ 1.500,50");
  });
});

describe("ModalNovaTransacao: duplicar", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 28, 12, 0, 0));
  });

  afterEach(() => vi.useRealTimers());

  it("abre preenchida com a transação, na data de hoje e sem repetir", async () => {
    const user = userEvent.setup();
    function Duplicar() {
      const [aberto, setAberto] = useState(false);
      return (
        <>
          <button onClick={() => setAberto(true)}>Duplicar</button>
          <ModalNovaTransacao
            aberto={aberto}
            modelo={{ descricao: "Mercado", valor: 230.4, tipo: 2, categoriaId: 2, cartaoId: 10 }}
            onFechar={() => setAberto(false)}
            onCriou={onCriou}
          />
        </>
      );
    }
    render(<Duplicar />);
    await user.click(screen.getByRole("button", { name: "Duplicar" }));
    const dentro = within(modal()!);
    await dentro.findByRole("option", { name: "Nubank" });

    expect(dentro.getByLabelText("Descrição")).toHaveValue("Mercado");
    expect(dentro.getByLabelText("Valor")).toHaveValue("R$ 230,40");
    expect(dentro.getByLabelText("Tipo")).toHaveValue("despesa");
    expect(dentro.getByLabelText("Categoria")).toHaveValue("2");
    expect(dentro.getByLabelText("Cartão de crédito", { selector: "select" })).toHaveValue("10");
    expect(dentro.getByLabelText(/Data/)).toHaveValue("2026-12-28");
    expect(dentro.getByRole("switch", { name: "Repetir todo mês" })).not.toBeChecked();
    expect(criarTransacao).not.toHaveBeenCalled();
  });
});

describe("ModalNovaTransacao: dinheiro devolvido", () => {
  const caixa = () => within(modal()!).getByRole("switch", { name: "Dinheiro devolvido (estorno ou reembolso)" });

  it("só aparece em despesa e, marcada, tira parcelas e repetir e grava a devolução no cartão", async () => {
    const sucesso = vi.spyOn(toast, "success");
    const user = await abrir();
    const dentro = within(modal()!);
    expect(dentro.queryByRole("switch", { name: /Dinheiro devolvido/ })).not.toBeInTheDocument();

    await user.type(dentro.getByLabelText("Descrição"), "Estorno tênis");
    await user.type(dentro.getByLabelText("Valor"), "6000");
    await user.clear(dentro.getByLabelText(/Data/));
    await user.type(dentro.getByLabelText(/Data/), "2026-11-20");
    await user.selectOptions(dentro.getByLabelText("Tipo"), "despesa");
    await user.click(dentro.getByRole("button", { name: "Cartão de crédito" }));
    await dentro.findByRole("option", { name: "Nubank" });
    await user.selectOptions(dentro.getByLabelText("Cartão de crédito", { selector: "select" }), "10");
    await user.selectOptions(dentro.getByLabelText("Categoria"), "2");
    await user.click(caixa());

    expect(caixa()).toBeChecked();
    expect(dentro.queryByLabelText("Parcelas")).not.toBeInTheDocument();
    expect(dentro.queryByRole("switch", { name: "Repetir todo mês" })).not.toBeInTheDocument();
    expect(dentro.getByLabelText("Data em que o dinheiro voltou")).toHaveValue("2026-11-20");
    expect(dentro.getByRole("group", { name: "Onde o dinheiro voltou?" })).toBeInTheDocument();
    await user.click(dentro.getByRole("button", { name: "Salvar transação" }));

    await vi.waitFor(() => expect(modal()).not.toBeInTheDocument());
    expect(criarTransacao).toHaveBeenCalledWith({
      descricao: "Estorno tênis",
      valor: 60,
      tipo: 2,
      categoriaId: 2,
      data: "2026-11-20",
      cartaoId: 10,
      devolucao: true,
    });
    expect(sucesso).toHaveBeenCalledWith("Devolução salva.");
  });

  it("trocar para receita desmarca a devolução", async () => {
    const user = await abrir();
    const dentro = within(modal()!);
    await user.selectOptions(dentro.getByLabelText("Tipo"), "despesa");
    await user.click(caixa());
    await user.selectOptions(dentro.getByLabelText("Tipo"), "receita");
    await user.selectOptions(dentro.getByLabelText("Tipo"), "despesa");

    expect(caixa()).not.toBeChecked();
  });

  it("abre marcada pelo Registrar devolução, com os dados da compra", async () => {
    const user = userEvent.setup();
    function Registrar() {
      const [aberto, setAberto] = useState(false);
      return (
        <>
          <button onClick={() => setAberto(true)}>Registrar</button>
          <ModalNovaTransacao
            aberto={aberto}
            modelo={{ descricao: "Tênis", valor: 150, tipo: 2, categoriaId: 2, cartaoId: 10, devolucao: true }}
            onFechar={() => setAberto(false)}
            onCriou={onCriou}
          />
        </>
      );
    }
    render(<Registrar />);
    await user.click(screen.getByRole("button", { name: "Registrar" }));
    const dentro = within(modal()!);
    await dentro.findByRole("option", { name: "Nubank" });

    expect(caixa()).toBeChecked();
    expect(dentro.getByLabelText("Descrição")).toHaveValue("Tênis");
    expect(dentro.getByLabelText("Valor")).toHaveValue("R$ 150,00");
    expect(dentro.getByLabelText("Cartão de crédito", { selector: "select" })).toHaveValue("10");
  });

  it("na receita de Reembolsos, avisa que a devolução vai em despesa, sem impedir o cadastro", async () => {
    vi.mocked(consultarCategoria).mockResolvedValue([
      { id: 1, descricao: "Salário", finalidade: Finalidade.Receita },
      { id: 5, descricao: "Reembolsos", finalidade: Finalidade.Receita },
    ]);
    const user = await abrir();
    const dentro = within(modal()!);
    await user.selectOptions(dentro.getByLabelText("Tipo"), "receita");
    await dentro.findByRole("option", { name: "Reembolsos" });
    expect(dentro.queryByTestId("aviso-reembolso")).not.toBeInTheDocument();

    await user.selectOptions(dentro.getByLabelText("Categoria"), "5");

    expect(dentro.getByTestId("aviso-reembolso")).toHaveTextContent("Dinheiro devolvido");
    expect(dentro.getByRole("button", { name: "Salvar transação" })).toBeEnabled();
  });
});
