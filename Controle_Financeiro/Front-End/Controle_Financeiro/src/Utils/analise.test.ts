import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { analisar, type MesesDaAnalise } from "./analise";
import type { TransacaoComCartao } from "./mesesLancamento";

const HOJE = dayjs("2026-12-25");
const CARTOES = [{ id: 10, nome: "Nubank", imagem: "", diaFechamento: 28, diaVencimento: 5 }];

let proximoId = 1;
function lancar(tipo: 1 | 2 | 3, data: string, valor: number, extras: Partial<TransacaoComCartao> = {}): TransacaoComCartao {
  const finalidade = { 1: Finalidade.Receita, 2: Finalidade.Despesa, 3: Finalidade.Investimento }[tipo];
  return {
    id: proximoId++,
    descricao: `Lançamento ${proximoId}`,
    valor,
    tipo,
    usuarioId: 1,
    usuarioNome: "Teste",
    categoriaId: tipo,
    categoriaDescricao: `Categoria ${tipo}`,
    finalidadeCategoria: finalidade,
    data: `${data}T00:00:00`,
    ...extras,
  };
}
const despesa = (data: string, valor: number, extras?: Partial<TransacaoComCartao>) => lancar(2, data, valor, extras);
const compra = (parcelas: Array<[string, number]>): CompraParceladaResponse => ({
  id: 1,
  descricao: "Notebook",
  valorTotal: 0,
  quantidadeParcelas: parcelas.length,
  dataCompra: parcelas[0][0],
  cartaoId: 10,
  categoriaId: 2,
  parcelas: parcelas.map(([dataVencimento, valor], i) => ({ id: i + 1, numero: i + 1, valor, dataVencimento, paga: false })),
});
const analisa = (transacoes: TransacaoComCartao[], meses: MesesDaAnalise = 6, compras: CompraParceladaResponse[] = []) =>
  analisar(transacoes, compras, CARTOES, meses, HOJE);
const chaves = (analise: ReturnType<typeof analisar>) => analise?.meses.map((mes) => mes.chave);

describe("analisar", () => {
  it("usa só meses fechados, sem o atual", () => {
    const analise = analisa([despesa("2026-01-10", 10), despesa("2026-12-10", 9999)]);

    expect(chaves(analise)).toEqual(["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"]);
    expect(analise!.medias.despesas).toBe(0);
  });

  it("funciona no dia 31, sem pular mês", () => {
    const analise = analisar([despesa("2026-01-10", 10)], [], CARTOES, 3, dayjs("2026-12-31"));

    expect(chaves(analise)).toEqual(["2026-09", "2026-10", "2026-11"]);
  });

  it("não divide pelos meses antes do primeiro lançamento, e um mês vazio depois dele conta como zero", () => {
    const nova = analisa([despesa("2026-10-10", 100), despesa("2026-11-10", 300)]);
    expect(chaves(nova)).toEqual(["2026-10", "2026-11"]);
    expect(nova!.medias.despesas).toBe(200);

    expect(analisa([despesa("2026-09-10", 300)], 3)!.medias.despesas).toBe(100);
  });

  it("é nulo sem lançamentos ou só com lançamentos do mês atual", () => {
    expect(analisa([])).toBeNull();
    expect(analisa([despesa("2026-12-10", 50)])).toBeNull();
  });

  it("tira a média de gastos, investimentos, receitas e sobra, com cartão no mês da fatura e parcela no vencimento", () => {
    const analise = analisa(
      [
        lancar(1, "2026-09-05", 2400),
        lancar(1, "2026-10-05", 2400),
        lancar(1, "2026-11-05", 2400),
        despesa("2026-09-10", 900),
        // Depois do fechamento: cai na fatura de outubro.
        despesa("2026-09-29", 1200, { cartaoId: 10 }),
        lancar(3, "2026-11-07", 600),
      ],
      3,
      [compra([["2026-11-10", 1500], ["2026-12-10", 1500]])],
    )!;

    expect(analise.meses.map((mes) => mes.despesas)).toEqual([900, 1200, 1500]);
    expect(analise.medias).toEqual({ receitas: 2400, despesas: 1200, investimentos: 200, saldo: 1000 });
    expect(analise.formasDePagar.map((forma) => [forma.nome, forma.total])).toEqual([
      ["Nubank", 2700],
      ["Sem cartão", 900],
    ]);
  });

  it("só compara com o período anterior quando os gastos cobrem ele todo", () => {
    const cobre = analisa([despesa("2026-06-10", 300), despesa("2026-10-10", 600)], 3)!;
    expect(cobre.medias.despesas).toBe(200);
    expect(cobre.anteriores?.despesas).toBe(100);

    // Investimento antigo não basta: o gasto pareceria ter disparado.
    expect(analisa([lancar(3, "2023-06-10", 50), despesa("2026-07-10", 300)], 3)!.anteriores).toBeNull();
    expect(analisa([lancar(3, "2023-06-10", 50)], 3)!.anteriores).toBeNull();
  });

  it("soma os gastos por categoria, da maior para a menor", () => {
    const analise = analisa(
      [despesa("2026-09-10", 100, { categoriaId: 7 }), despesa("2026-10-10", 200, { categoriaId: 8 }), despesa("2026-11-10", 500, { categoriaId: 7 })],
      3,
    )!;

    expect(analise.categorias).toEqual([
      { categoriaId: 7, total: 600, media: 200, percentual: 75 },
      { categoriaId: 8, total: 200, media: 66.67, percentual: 25 },
    ]);
  });

  it("compara o último mês com a média dos outros, com a maior diferença primeiro", () => {
    const analise = analisa(
      [
        despesa("2026-09-10", 100, { categoriaId: 7 }),
        despesa("2026-10-10", 100, { categoriaId: 7 }),
        despesa("2026-11-10", 160, { categoriaId: 7 }),
        despesa("2026-10-11", 400, { categoriaId: 8 }),
        ...["2026-09-12", "2026-10-12", "2026-11-12"].map((data) => despesa(data, 50, { categoriaId: 9 })),
      ],
      3,
    )!;

    expect(analise.mudancas).toEqual([
      { categoriaId: 8, ultimo: 0, media: 200, diferenca: -200 },
      { categoriaId: 7, ultimo: 160, media: 100, diferenca: 60 },
    ]);
    expect(analisa([despesa("2026-11-10", 160)])!.mudancas).toEqual([]);
  });

  it("acha os gastos que se repetem em metade dos meses, no mínimo 3, sem as parcelas", () => {
    const nos = (descricao: string, meses: string[], valor: number) => meses.map((mes) => despesa(`${mes}-09`, valor, { descricao }));
    const analise = analisa(
      [...nos("Spotify", ["2026-06", "2026-07", "2026-08"], 20), ...nos(" SPOTIFY ", ["2026-10", "2026-11"], 25), ...nos("Cinema", ["2026-06", "2026-11"], 40)],
      6,
      [compra([["2026-09-10", 10], ["2026-10-10", 10], ["2026-11-10", 10]])],
    )!;

    expect(analise.repetidos).toEqual([{ descricao: "Spotify", meses: 5, media: 22 }]);
  });

  it("junta o mesmo ativo sem diferenciar maiúsculas e acentos, e soma por categoria", () => {
    const analise = analisa([
      lancar(3, "2026-10-07", 300, { descricao: "MXRF11", categoriaDescricao: "Ações e fundos" }),
      lancar(3, "2026-11-07", 200, { descricao: "mxrf11", categoriaDescricao: "Ações e fundos" }),
      lancar(3, "2026-11-08", 500, { descricao: "Bitcoin", categoriaDescricao: "Criptomoedas" }),
      lancar(3, "2026-12-08", 999, { descricao: "Bitcoin", categoriaDescricao: "Criptomoedas" }),
    ])!;

    expect(analise.ativos).toEqual([
      { nome: "Bitcoin", total: 500, percentual: 50 },
      { nome: "MXRF11", total: 500, percentual: 50 },
    ]);
    expect(analise.investimentosPorCategoria.map((grupo) => grupo.nome)).toEqual(["Ações e fundos", "Criptomoedas"]);
  });
});
