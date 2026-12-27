import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import type { TransacaoComCartao } from "./mesesLancamento";
import { carteiraEm, dividendosEm, duracao, marcasDoTempo, totalInvestido, type Simulacao } from "./projecao";

const simulacao: Simulacao = { carteira: 16806, anos: 5, dividendos: 12, variacao: 0, reinvestir: true };

describe("projeção de dividendos", () => {
  it("soma os aportes e reinveste os dividendos", () => {
    expect([12, 24, 36, 48, 60].map((mes) => Math.round(dividendosEm(simulacao, 2500, mes)))).toEqual([504, 881, 1303, 1775, 2305]);
    expect(Math.round(carteiraEm(simulacao, 2500, 60))).toBe(230471);
    expect(Math.round(carteiraEm(simulacao, 3500, 60))).toBe(310812);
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
});

describe("nomes do tempo", () => {
  it("escolhe no máximo cinco marcas", () => {
    expect(marcasDoTempo(12)).toEqual([3, 6, 9, 12]);
    expect(marcasDoTempo(60)).toEqual([12, 24, 36, 48, 60]);
    for (let anos = 1; anos <= 40; anos++) expect(marcasDoTempo(anos * 12).length, `${anos} anos`).toBeLessThanOrEqual(5);
  });

  it("escreve a duração", () => {
    expect([0, 1, 12, 38].map(duracao)).toEqual(["Hoje", "1 mês", "1 ano", "3 anos e 2 meses"]);
  });
});
