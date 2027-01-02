import { describe, expect, it } from "vitest";

import type { CartaoResponse } from "../Services/CartaoService";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { historicoTotais, totaisDoMes } from "./historicoTotais";
import type { TransacaoComCartao } from "./mesesLancamento";

const base = { usuarioId: 1, usuarioNome: "Cauã", categoriaId: 1, categoriaDescricao: "Categoria", descricao: "x" };
const cartoes: CartaoResponse[] = [{ id: 10, nome: "Nubank", imagem: "nubank.png", diaFechamento: 28, diaVencimento: 5 }];

const transacoes: TransacaoComCartao[] = [
  { ...base, id: 1, valor: 6000, tipo: 1, finalidadeCategoria: Finalidade.Receita, data: "2026-11-05T00:00:00" },
  { ...base, id: 2, valor: 6200, tipo: 1, finalidadeCategoria: Finalidade.Receita, data: "2026-12-05T00:00:00" },
  { ...base, id: 3, valor: 0.1, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-12-06T00:00:00" },
  { ...base, id: 4, valor: 0.2, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-12-07T00:00:00" },
  // Despesa antiga com categoria de investimento conta como investimento.
  { ...base, id: 5, valor: 500, tipo: 2, finalidadeCategoria: Finalidade.Investimento, data: "2026-12-20T00:00:00" },
  // Comprada em novembro, depois do fechamento: cai na fatura de dezembro.
  { ...base, id: 6, valor: 100, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-11-29T00:00:00", cartaoId: 10 },
];

const compras: CompraParceladaResponse[] = [
  {
    id: 1,
    descricao: "Notebook",
    valorTotal: 2000,
    quantidadeParcelas: 2,
    dataCompra: "2026-11-03T00:00:00",
    cartaoId: 10,
    categoriaId: 1,
    parcelas: [
      { id: 11, numero: 1, valor: 1000, dataVencimento: "2026-11-10T00:00:00", paga: true },
      { id: 12, numero: 2, valor: 1000, dataVencimento: "2026-12-10T00:00:00", paga: false },
    ],
  },
];

describe("historicoTotais", () => {
  it("dá os 6 meses que terminam no escolhido, com fatura, parcela e investimento nas regras dos totais", () => {
    const historico = historicoTotais(transacoes, compras, cartoes, "todos", "2026-12");

    expect(historico.map((mes) => mes.chave)).toEqual(["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]);
    expect(historico[4]).toEqual({ chave: "2026-11", receitas: 6000, despesas: 1000, investimentos: 0, saldo: 5000 });
    expect(historico[5]).toEqual({ chave: "2026-12", receitas: 6200, despesas: 1100.3, investimentos: 500, saldo: 4599.7 });
  });

  it("totaisDoMes dá o mesmo resultado para um mês só", () => {
    expect(totaisDoMes(transacoes, compras, cartoes, "todos", "2026-12")).toEqual(historicoTotais(transacoes, compras, cartoes, "todos", "2026-12")[5]);
  });

  it("atravessa a virada do ano", () => {
    expect(historicoTotais([], [], [], "todos", "2027-02").map((mes) => mes.chave)).toEqual([
      "2026-09",
      "2026-10",
      "2026-11",
      "2026-12",
      "2027-01",
      "2027-02",
    ]);
  });

  it("segue o filtro de tipo", () => {
    expect(historicoTotais(transacoes, compras, cartoes, 1, "2026-12")[5]).toMatchObject({ receitas: 6200, despesas: 0, investimentos: 0 });
    expect(historicoTotais(transacoes, compras, cartoes, 2, "2026-12")[5]).toMatchObject({ receitas: 0, despesas: 1100.3, investimentos: 500 });
  });

  it("não tem histórico em todos os meses", () => {
    expect(historicoTotais(transacoes, compras, cartoes, "todos", "todos")).toEqual([]);
  });

  it("conta só o lucro da venda calculada e mantém a sobra do mês", () => {
    const venda = { ...base, id: 20, valor: 250, tipo: 1, finalidadeCategoria: Finalidade.Receita, categoriaDescricao: "Vendas", data: "2027-01-10T00:00:00" };
    const comCusto = totaisDoMes([{ ...venda, custoDaVenda: 200 }], [], cartoes, "todos", "2027-01");
    const semCusto = totaisDoMes([venda], [], cartoes, "todos", "2027-01");

    expect(comCusto).toMatchObject({ receitas: 50, investimentos: -200, saldo: 250 });
    expect(semCusto).toMatchObject({ receitas: 250, investimentos: 0, saldo: 250 });
  });
});

describe("devoluções nos totais", () => {
  const despesa = (id: number, valor: number, data: string, devolucao = false): TransacaoComCartao => ({
    ...base,
    id,
    valor,
    tipo: 2,
    finalidadeCategoria: Finalidade.Despesa,
    data: `${data}T00:00:00`,
    devolucao,
  });

  it("as despesas do mês já vêm com as devoluções descontadas, e a sobra também", () => {
    const doMes = [
      { ...base, id: 1, valor: 6000, tipo: 1, finalidadeCategoria: Finalidade.Receita, data: "2027-01-05T00:00:00" },
      despesa(2, 3640, "2027-01-10"),
      despesa(3, 459.9, "2027-01-12", true),
    ];

    expect(totaisDoMes(doMes, [], cartoes, "todos", "2027-01")).toMatchObject({ despesas: 3180.1, saldo: 2819.9 });
  });

  it("um mês só com devolução mostra zero em despesas, nunca um valor negativo", () => {
    expect(totaisDoMes([despesa(1, 120, "2027-01-10", true)], [], cartoes, "todos", "2027-01")).toMatchObject({ despesas: 0, saldo: 0 });
  });
});
