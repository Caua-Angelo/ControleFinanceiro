import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { analisar, primeiroMesDaConta } from "./analise";
import type { TransacaoComCartao } from "./mesesLancamento";
import { periodoFechado } from "./periodoEvolucao";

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
const analisa = (transacoes: TransacaoComCartao[], meses = 6, compras: CompraParceladaResponse[] = []) =>
  analisar(transacoes, compras, CARTOES, periodoFechado(meses, HOJE), HOJE);
const chaves = (analise: ReturnType<typeof analisar>) => analise?.meses.map((mes) => mes.chave);

describe("analisar", () => {
  it("usa só meses fechados, sem o atual", () => {
    const analise = analisa([despesa("2026-01-10", 10), despesa("2026-12-10", 9999)]);

    expect(chaves(analise)).toEqual(["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"]);
    expect(analise!.medias.despesas).toBe(0);
  });

  it("funciona no dia 31, sem pular mês", () => {
    const analise = analisar([despesa("2026-01-10", 10)], [], CARTOES, periodoFechado(3, dayjs("2026-12-31")), dayjs("2026-12-31"));

    expect(chaves(analise)).toEqual(["2026-09", "2026-10", "2026-11"]);
  });

  it("aceita qualquer período, até o mês atual e sem os meses futuros", () => {
    const lancamentos = [despesa("2025-01-10", 170), despesa("2026-12-10", 24), despesa("2027-01-10", 999)];
    const livre = analisar(lancamentos, [], CARTOES, { de: "2025-01", ate: "2026-05" }, HOJE)!;
    expect(livre.meses).toHaveLength(17);
    expect(livre.medias.despesas).toBe(10);

    const comOAtual = analisar(lancamentos, [], CARTOES, { de: "2026-11", ate: "2027-02" }, HOJE);
    expect(chaves(comOAtual)).toEqual(["2026-11", "2026-12"]);
    expect(comOAtual!.medias.despesas).toBe(12);
  });

  it("é nulo quando o período termina antes do primeiro lançamento", () => {
    const lancamentos = [despesa("2026-10-10", 10), despesa("2026-08-10", 10)];
    expect(analisar(lancamentos, [], CARTOES, { de: "2025-01", ate: "2025-06" }, HOJE)).toBeNull();
    expect(primeiroMesDaConta(lancamentos, [], CARTOES)).toBe("2026-08");
    expect(primeiroMesDaConta([], [], CARTOES)).toBeNull();
  });

  it("soma os investimentos do mês atual só até hoje", () => {
    const investimentos = [lancar(3, "2026-12-25", 500, { descricao: "MXRF11" }), lancar(3, "2026-12-26", 70, { descricao: "MXRF11" })];
    expect(analisar(investimentos, [], CARTOES, { de: "2026-06", ate: "2027-06" }, HOJE)!.ativos).toMatchObject([{ nome: "MXRF11", total: 500 }]);
  });

  it("não divide pelos meses antes do primeiro lançamento, e um mês vazio depois dele conta como zero", () => {
    const nova = analisa([despesa("2026-10-10", 100), despesa("2026-11-10", 300)]);
    expect(chaves(nova)).toEqual(["2026-10", "2026-11"]);
    expect(nova!.medias.despesas).toBe(200);

    expect(analisa([despesa("2026-09-10", 300)], 3)!.medias.despesas).toBe(100);
  });

  it("é nulo sem transações ou só com lançamentos do mês atual", () => {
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

  it("tira o custo da venda calculada do ativo e da categoria em que ele foi comprado", () => {
    const analise = analisa([
      lancar(3, "2026-10-07", 500, { descricao: "PETR4", categoriaDescricao: "Ações e fundos" }),
      lancar(3, "2026-10-08", 300, { descricao: "MXRF11", categoriaDescricao: "Ações e fundos" }),
      lancar(1, "2026-11-07", 650, { descricao: "PETR4", categoriaDescricao: "Vendas", custoDaVenda: 500, categoriaDaCompra: "Ações e fundos" }),
    ])!;

    expect(analise.ativos).toEqual([{ nome: "MXRF11", total: 300, percentual: 100 }]);
    expect(analise.investimentosPorCategoria).toEqual([{ nome: "Ações e fundos", total: 300, percentual: 100 }]);
  });
});

describe("analisar: devoluções", () => {
  it("as categorias vêm com as devoluções descontadas, e a que fica em zero sai da lista", () => {
    const analise = analisa(
      [
        despesa("2026-11-02", 500, { categoriaId: 7 }),
        despesa("2026-11-20", 100, { categoriaId: 7, devolucao: true }),
        despesa("2026-11-05", 120, { categoriaId: 8 }),
        despesa("2026-11-25", 120, { categoriaId: 8, devolucao: true }),
        despesa("2026-11-07", 100, { categoriaId: 9 }),
      ],
      1,
    )!;

    expect(analise.categorias).toEqual([
      { categoriaId: 7, total: 400, media: 400, percentual: 80 },
      { categoriaId: 9, total: 100, media: 100, percentual: 20 },
    ]);
    expect(analise.meses[0].despesas).toBe(500);
  });

  it("a devolução não conta como gasto que se repete, e a forma de pagar mostra o valor descontado", () => {
    const meses = ["2026-09", "2026-10", "2026-11"];
    const analise = analisa(
      [
        ...meses.map((mes) => despesa(`${mes}-09`, 30, { descricao: "Estorno Uber", devolucao: true })),
        despesa("2026-11-10", 200, { cartaoId: 10 }),
        despesa("2026-11-15", 50, { cartaoId: 10, devolucao: true }),
      ],
      3,
    )!;

    expect(analise.repetidos).toEqual([]);
    expect(analise.formasDePagar.find((forma) => forma.nome === "Nubank")).toMatchObject({ total: 150 });
  });
});
