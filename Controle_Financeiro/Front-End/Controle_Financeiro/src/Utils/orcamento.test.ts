import { describe, expect, it } from "vitest";

import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import type { TotaisDoMes } from "./historicoTotais";
import { despesasDoPeriodo, escreverPercentual, lerPercentual, limiteDoTotal, limiteEmReais, linhasDoOrcamento, receitaDosLimites, somarGastos } from "./orcamento";
import type { TransacaoComCartao } from "./mesesLancamento";
import { lerArquivo, listarArquivos } from "../test/arquivos";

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
      limites.map(([categoriaId, valor]) => ({ categoriaId, valor, percentual: null })),
      lista,
      gastos.map(([categoriaId, valor]) => ({ categoriaId, valor })),
      0,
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

describe("limites em % da receita", () => {
  const mes = (chave: string, receitas: number): TotaisDoMes => ({ chave, receitas, despesas: 0, investimentos: 0, saldo: receitas });
  const dezembro = { mes: "2026-12", valor: 6200, doMesAnterior: false };

  it("no mês atual usa a maior receita entre ele e o anterior", () => {
    expect(receitaDosLimites(mes("2026-11", 6200), mes("2026-12", 30), "2026-12")).toEqual({ mes: "2026-11", valor: 6200, doMesAnterior: true });
    expect(receitaDosLimites(mes("2026-11", 6200), mes("2026-12", 6300), "2026-12")).toEqual({ mes: "2026-12", valor: 6300, doMesAnterior: false });
  });

  it("em mês futuro usa só a receita dele, mesmo zerada", () => {
    expect(receitaDosLimites(mes("2026-12", 6200), mes("2027-01", 0), "2026-12")).toEqual({ mes: "2027-01", valor: 0, doMesAnterior: false });
  });

  it("em mês passado usa só a receita dele", () => {
    expect(receitaDosLimites(mes("2026-09", 9000), mes("2026-10", 5000), "2026-12")).toEqual({ mes: "2026-10", valor: 5000, doMesAnterior: false });
  });

  it("transforma a % em reais, com centavos, e não calcula sem receita", () => {
    expect(limiteEmReais({ valor: null, percentual: 10 }, 6200)).toBe(620);
    expect(limiteEmReais({ valor: null, percentual: 12.5 }, 1234.56)).toBe(154.32);
    expect(limiteEmReais({ valor: null, percentual: 10 }, 0)).toBeNull();
    expect(limiteEmReais({ valor: 800, percentual: null }, 0)).toBe(800);
  });

  it("o limite do total compara com a soma das despesas", () => {
    const limites = [{ categoriaId: null, valor: null, percentual: 60 }, { categoriaId: 1, valor: 10, percentual: null }];
    expect(limiteDoTotal(limites, [{ valor: 2000 }, { valor: 677.8 }], dezembro)).toEqual({ percentual: 60, limite: 3720, gasto: 2677.8, situacao: "folga", receita: dezembro });
    expect(limiteDoTotal(limites, [{ valor: 3720.01 }], dezembro)?.situacao).toBe("passou");
    expect(limiteDoTotal(limites.slice(1), [], dezembro)).toBeNull();
  });

  it("categoria em % sem receita fica por último, sem limite em reais", () => {
    const categorias = [1, 2].map((id) => ({ id, descricao: `C${id}`, finalidade: Finalidade.Despesa }));
    const limites = [{ categoriaId: 1, valor: null, percentual: 10 }, { categoriaId: 2, valor: 100, percentual: null }];
    expect(linhasDoOrcamento(limites, categorias, [{ categoriaId: 1, valor: 50 }], 0).map((l) => [l.descricao, l.gasto, l.limite])).toEqual([["C2", 0, 100], ["C1", 50, null]]);
    expect(linhasDoOrcamento(limites, categorias, [{ categoriaId: 1, valor: 50 }], 400)[0]).toMatchObject({ limite: 40, percentual: 125, percentualDaReceita: 10, situacao: "passou" });
  });

  it.each([
    ["10", 10],
    ["12,5", 12.5],
    ["12,5%", 12.5],
    ["100 %", 100],
    ["100,01", null],
    ["1.800", null],
    ["0,004", null],
    ["0", null],
    ["", null],
    ["abc", null],
  ])("lê a %% %j como %j", (texto, esperado) => expect(lerPercentual(texto)).toBe(esperado));

  it("escreve a % sem zeros à toa", () => {
    expect([60, 12.5, 0.25].map(escreverPercentual)).toEqual(["60%", "12,5%", "0,25%"]);
  });
});


describe("devolução nas despesas", () => {
  it("entra negativa e diminui a categoria no mês em que o dinheiro voltou", () => {
    const transacoes = [gasto(5, 300, "2026-12-02", { id: 1 }), gasto(5, 200, "2026-12-20", { id: 2, devolucao: true })];

    const despesas = despesasDoPeriodo(transacoes, [], [NUBANK], "2026-12");

    expect(despesas.map((d) => d.valor)).toEqual([300, -200]);
    expect(despesas[1]).toMatchObject({ chave: "t-2", devolucao: true });
    expect(somarGastos(despesas)).toBe(100);
  });

  it("no cartão, segue a mesma regra de fechamento da compra", () => {
    const estorno = gasto(1, 60, "2026-12-11", { cartaoId: 10, devolucao: true });

    expect(despesasDoPeriodo([estorno], [], [NUBANK], "2026-12")).toEqual([]);
    expect(despesasDoPeriodo([estorno], [], [NUBANK], "2027-01").map((d) => d.valor)).toEqual([-60]);
  });

  it("o total nunca fica abaixo de zero, também no limite do total e no da categoria", () => {
    const despesas = despesasDoPeriodo([gasto(5, 120, "2026-12-05", { devolucao: true })], [], [NUBANK], "2026-12");
    const receita = { mes: "2026-12", valor: 1000, doMesAnterior: false };

    expect(somarGastos(despesas)).toBe(0);
    expect(limiteDoTotal([{ categoriaId: null, valor: 500, percentual: null }] as never, despesas, receita)).toMatchObject({ gasto: 0 });
    const categorias = [{ id: 5, descricao: "Viagens", finalidade: Finalidade.Despesa }] as never;
    expect(linhasDoOrcamento([{ categoriaId: 5, valor: 500, percentual: null }] as never, categorias, despesas, 1000)).toMatchObject([{ gasto: 0 }]);
  });
});

describe("toda soma de despesa passa por despesasDoPeriodo", () => {
  // Uma soma de despesa feita à mão esquece a devolução, que vem negativa. Quem precisa do valor de uma despesa usa valorDaDespesa.
  const arquivos = listarArquivos("src", (caminho) => /\.tsx?$/.test(caminho) && !/\.test\.tsx?$/.test(caminho) && !caminho.startsWith("src/test/"));

  it("nenhum arquivo soma o valor cru de uma despesa", () => {
    const somaCrua = /despesas?\s*\+=\s*\w+\.valor\b|tipo === (?:2|TipoTransacao\.Despesa)\)?[^\n;]*\+=\s*\w+\.valor\b/i;
    const comSomaCrua = arquivos.filter((caminho) => somaCrua.test(lerArquivo(caminho)));

    expect(arquivos.length).toBeGreaterThan(50);
    expect(comSomaCrua).toEqual([]);
  });
});
