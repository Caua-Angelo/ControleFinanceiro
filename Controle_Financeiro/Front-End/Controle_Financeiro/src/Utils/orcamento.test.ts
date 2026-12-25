import { describe, expect, it } from "vitest";

import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { despesasDoPeriodo, lerLimite, linhasDoOrcamento } from "./orcamento";
import type { TransacaoComCartao } from "./mesesLancamento";

const NUBANK = { id: 10, nome: "Nubank", imagem: "", diaFechamento: 10, diaVencimento: 17 };

const gasto = (categoriaId: number, valor: number, data: string, extras: Partial<TransacaoComCartao> = {}): TransacaoComCartao => ({
  id: 1,
  descricao: "Compra",
  valor,
  tipo: 2,
  usuarioId: 1,
  usuarioNome: "T",
  categoriaId,
  categoriaDescricao: "",
  finalidadeCategoria: Finalidade.Despesa,
  data: `${data}T00:00:00`,
  ...extras,
});

const SOFA: CompraParceladaResponse = {
  id: 1,
  descricao: "Sofá",
  valorTotal: 300,
  quantidadeParcelas: 3,
  dataCompra: "2026-11-05T00:00:00",
  cartaoId: 10,
  categoriaId: 2,
  parcelas: [
    { id: 1, numero: 1, valor: 100, dataVencimento: "2026-11-17T00:00:00", paga: true },
    { id: 2, numero: 2, valor: 100, dataVencimento: "2026-12-17T00:00:00", paga: true },
    { id: 3, numero: 3, valor: 100, dataVencimento: "2027-01-17T00:00:00", paga: false },
  ],
};

describe("despesasDoPeriodo", () => {
  it("compra no cartão depois do fechamento conta no mês seguinte", () => {
    const transacoes = [gasto(1, 50, "2026-12-10", { cartaoId: 10 }), gasto(1, 70, "2026-12-11", { cartaoId: 10 }), gasto(1, 30, "2026-12-31")];

    expect(despesasDoPeriodo(transacoes, [], [NUBANK], "2026-12").map((d) => d.valor)).toEqual([50, 30]);
    expect(despesasDoPeriodo(transacoes, [], [NUBANK], "2027-01").map((d) => d.valor)).toEqual([70]);
  });

  it("cada parcela conta no mês em que vence, paga ou não, na categoria da compra", () => {
    for (const mes of ["2026-11", "2026-12", "2027-01"]) {
      expect(despesasDoPeriodo([], [SOFA], [NUBANK], mes)).toMatchObject([{ categoriaId: 2, valor: 100 }]);
    }
    expect(despesasDoPeriodo([], [SOFA], [NUBANK], "todos")).toHaveLength(3);
  });

  it("leva o que identifica cada gasto: descrição, dia, cartão e parcela", () => {
    const transacoes = [gasto(1, 50, "2026-11-29", { id: 7, descricao: "Tênis", cartaoId: 10 }), gasto(1, 30, "2026-12-31", { id: 8, descricao: "Pão" })];

    expect(despesasDoPeriodo(transacoes, [SOFA], [NUBANK], "2026-12")).toEqual([
      { chave: "t-7", categoriaId: 1, valor: 50, descricao: "Tênis", data: "2026-11-29", cartao: "Nubank", parcela: null },
      { chave: "t-8", categoriaId: 1, valor: 30, descricao: "Pão", data: "2026-12-31", cartao: null, parcela: null },
      { chave: "p-2", categoriaId: 2, valor: 100, descricao: "Sofá", data: "2026-12-17", cartao: "Nubank", parcela: { numero: 2, quantidade: 3 } },
    ]);
  });

  it("receita, investimento e despesa antiga de investimento ficam de fora", () => {
    const transacoes = [
      gasto(1, 10, "2026-12-01", { tipo: 1, finalidadeCategoria: Finalidade.Receita }),
      gasto(1, 10, "2026-12-01", { tipo: 3, finalidadeCategoria: Finalidade.Investimento }),
      gasto(1, 10, "2026-12-01", { finalidadeCategoria: Finalidade.Investimento }),
    ];

    expect(despesasDoPeriodo(transacoes, [], [], "2026-12")).toEqual([]);
  });
});

describe("linhasDoOrcamento", () => {
  const categorias = ["Folga", "Oitenta", "Atenção", "Cheio", "Passou", "Parado"].map((descricao, i) => ({
    id: i + 1,
    descricao,
    finalidade: Finalidade.Despesa,
  }));
  const linhas = (limites: Array<[number, number]>, gastos: Array<[number, number]>, lista = categorias) =>
    linhasDoOrcamento(
      limites.map(([categoriaId, valor]) => ({ categoriaId, valor })),
      lista,
      gastos.map(([categoriaId, valor]) => ({ categoriaId, valor })),
    );

  it("separa folga (até 80%), atenção (até 100%) e passou, do mais apertado ao mais folgado", () => {
    const limites = categorias.map((c): [number, number] => [c.id, 100]);
    const resultado = linhas(limites, [[1, 40], [2, 80], [3, 80.01], [4, 60], [4, 40], [5, 100.01], [99, 500]]);

    expect(resultado.map((l) => [l.descricao, l.situacao, l.percentual])).toEqual([
      ["Passou", "passou", 100],
      ["Cheio", "atencao", 100],
      ["Atenção", "atencao", 80],
      ["Oitenta", "folga", 80],
      ["Folga", "folga", 40],
      ["Parado", "folga", 0],
    ]);
  });

  it("soma em centavos", () => {
    expect(linhas([[1, 0.3]], [[1, 0.1], [1, 0.2]])[0]).toMatchObject({ gasto: 0.3, situacao: "atencao" });
  });

  it("categoria que deixou de ser de despesa ou não existe mais sai da lista", () => {
    expect(linhas([[1, 100], [77, 100]], [], [{ id: 1, descricao: "Virou receita", finalidade: Finalidade.Receita }])).toEqual([]);
  });
});

describe("lerLimite", () => {
  it.each([
    ["800", 800],
    ["800,50", 800.5],
    ["800.50", 800.5],
    ["1.800", 1800],
    ["1.800,50", 1800.5],
    ["1.234.567,89", 1234567.89],
    [" 90 ", 90],
    ["", null],
    ["0", null],
    ["-5", null],
    ["abc", null],
    ["1,2,3", null],
  ])("%j vira %j", (texto, esperado) => expect(lerLimite(texto)).toBe(esperado));
});
