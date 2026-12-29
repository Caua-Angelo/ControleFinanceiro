import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import type { TransacaoComCartao } from "./mesesLancamento";
import { anosDasColunas, carteiraEm, dividendosEm, duracao, marcasDoTempo, proventosDoAno, taxaDeProventos, totalInvestido, type Simulacao } from "./projecao";

const simulacao: Simulacao = { carteira: 16806, anos: 5, dividendos: 12, variacao: 0, reinvestir: true };

describe("projeção de dividendos", () => {
  it("soma os aportes e reinveste os dividendos", () => {
    expect([12, 24, 36, 48, 60].map((mes) => Math.round(dividendosEm(simulacao, 2500, mes)))).toEqual([504, 881, 1303, 1775, 2305]);
    expect(Math.round(carteiraEm(simulacao, 2500, 60))).toBe(230471);
    expect(Math.round(carteiraEm(simulacao, 3500, 60))).toBe(310812);
  });

  it("soma os 12 meses de cada ano, sobre o que estava investido no começo de cada mês", () => {
    const parada = { ...simulacao, carteira: 1000, reinvestir: false };
    expect(proventosDoAno(parada, 0, 1)).toBeCloseTo(120, 6);
    // Com R$ 100 por mês, a carteira vai de 1.000 a 2.100 no primeiro ano e de 2.200 a 3.300 no segundo.
    expect(proventosDoAno(parada, 100, 1)).toBeCloseTo(186, 6);
    expect(proventosDoAno(parada, 100, 2)).toBeCloseTo(330, 6);
  });

  it("sem reinvestir e sem variação, a carteira cresce só com os aportes", () => {
    const semReinvestir = { ...simulacao, reinvestir: false };
    expect(carteiraEm(semReinvestir, 2500, 12)).toBeCloseTo(16806 + 12 * 2500, 6);
    expect(dividendosEm(semReinvestir, 2500, 0)).toBeCloseTo(168.06, 6);
  });

  it("aplica a variação anual dos ativos, para cima e para baixo", () => {
    const parada = { ...simulacao, carteira: 1000, reinvestir: false };
    expect(carteiraEm({ ...parada, variacao: 10 }, 0, 12)).toBeCloseTo(1100, 6);
    expect(carteiraEm({ ...parada, variacao: -10 }, 0, 24)).toBeCloseTo(810, 6);
    // Variação e dividendos reinvestidos se multiplicam: 1,10 x 1,12.
    expect(carteiraEm({ ...parada, variacao: 10, reinvestir: true }, 0, 12)).toBeCloseTo(1232, 6);
  });
});

describe("total já investido", () => {
  const lancamento = (valor: number, categoriaDescricao: string, finalidadeCategoria: Finalidade, data = "2026-10-05"): TransacaoComCartao => ({
    id: 1,
    descricao: "MXRF11",
    valor,
    tipo: 3,
    data,
    categoriaId: 1,
    categoriaDescricao,
    finalidadeCategoria,
    usuarioId: 1,
    usuarioNome: "Teste",
  });
  const total = (...transacoes: TransacaoComCartao[]) => totalInvestido(transacoes, dayjs("2026-12-27"));

  it("soma os investimentos até hoje, desconta as vendas e deixa a reserva de fora", () => {
    expect(
      total(
        lancamento(1000.1, "Ações e fundos", Finalidade.Investimento),
        lancamento(500.2, "Renda fixa", Finalidade.Investimento, "2026-12-27T00:00:00"),
        lancamento(300, "Vendas", Finalidade.Receita),
        lancamento(9000, "Reserva de emergência", Finalidade.Investimento),
        lancamento(700, "Ações e fundos", Finalidade.Investimento, "2026-12-28"),
        lancamento(50, "Rendimentos", Finalidade.Receita),
      ),
    ).toBe(1200.3);
  });

  it("nunca fica negativo", () => {
    expect(total(lancamento(300, "Vendas", Finalidade.Receita))).toBe(0);
  });

  it("desconta o custo da venda calculada, e não o valor vendido", () => {
    expect(
      total(lancamento(1000, "Ações e fundos", Finalidade.Investimento), { ...lancamento(300, "Vendas", Finalidade.Receita), tipo: 1, custoDaVenda: 200 }),
    ).toBe(800);
  });
});

describe("taxa de proventos", () => {
  const lancamento = (valor: number, data: string, provento = false): TransacaoComCartao => ({
    id: 1,
    descricao: "MXRF11",
    valor,
    tipo: provento ? 1 : 3,
    data,
    categoriaId: 1,
    categoriaDescricao: provento ? "Rendimentos" : "Ações e fundos",
    finalidadeCategoria: provento ? Finalidade.Receita : Finalidade.Investimento,
    usuarioId: 1,
    usuarioNome: "Teste",
  });
  const taxa = (...transacoes: TransacaoComCartao[]) => taxaDeProventos(transacoes, dayjs("2026-12-27"));

  it("divide o que caiu em 12 meses pelo que estava investido", () => {
    expect(taxa(lancamento(1000, "2025-01-05"), lancamento(90, "2026-06-10", true), lancamento(500, "2025-12-20", true), lancamento(70, "2027-01-04", true))).toEqual({ taxa: 9, daConta: true });
  });

  it("usa a média do período, para um aporte recente não derrubar a taxa", () => {
    // 1.000 o ano todo e mais 1.200 só no último mês: média de 1.100.
    expect(taxa(lancamento(1000, "2025-01-05"), lancamento(1200, "2026-12-10"), lancamento(110, "2026-06-10", true)).taxa).toBe(10);
  });

  it("sem histórico, ou com uma taxa absurda, usa 12% como exemplo", () => {
    const exemplo = { taxa: 12, daConta: false };
    expect(taxa()).toEqual(exemplo);
    expect(taxa(lancamento(1000, "2025-01-05"))).toEqual(exemplo);
    expect(taxa(lancamento(90, "2026-06-10", true))).toEqual(exemplo);
    expect(taxa(lancamento(100, "2025-01-05"), lancamento(90, "2026-06-10", true))).toEqual(exemplo);
  });
});

describe("nomes do tempo", () => {
  it("escolhe no máximo cinco marcas", () => {
    expect(marcasDoTempo(12)).toEqual([3, 6, 9, 12]);
    expect(marcasDoTempo(60)).toEqual([12, 24, 36, 48, 60]);
    for (let anos = 1; anos <= 40; anos++) expect(marcasDoTempo(anos * 12).length, `${anos} anos`).toBeLessThanOrEqual(5);
  });

  it("escolhe no máximo cinco colunas, sempre com a do último ano", () => {
    expect(anosDasColunas(1)).toEqual([1]);
    expect(anosDasColunas(5)).toEqual([1, 2, 3, 4, 5]);
    expect(anosDasColunas(7)).toEqual([1, 3, 5, 7]);
    for (let anos = 1; anos <= 40; anos++) {
      const colunas = anosDasColunas(anos);
      expect(colunas.length, `${anos} anos`).toBeLessThanOrEqual(5);
      expect(colunas[0]).toBeGreaterThan(0);
      expect(colunas.at(-1)).toBe(anos);
    }
  });

  it("escreve a duração", () => {
    expect([0, 1, 12, 38].map(duracao)).toEqual(["Hoje", "1 mês", "1 ano", "3 anos e 2 meses"]);
  });
});
