import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { compra, provento, venda } from "../test/operacoes";
import { montarCarteira, montarVendas } from "./carteira";

const HOJE = dayjs("2027-01-01");
const montar = (transacoes: Parameters<typeof montarCarteira>[0], precos: Record<string, number> = {}) => montarCarteira(transacoes, precos, HOJE);

describe("montarCarteira", () => {
  it("dá o preço médio, a variação e a rentabilidade, que soma os proventos e o lucro das vendas", () => {
    const carteira = montar(
      [
        compra("ITSA4", "2026-08-01", 4_293.33, 400),
        venda("ITSA4", "2026-09-01", 1_173.33, 100),
        provento("itsa4 ", "2026-10-01", 59.8),
      ],
      { ITSA4: 12.94 },
    )!;

    const [itsa] = carteira.ativos;
    expect(itsa).toMatchObject({ nome: "ITSA4", quantidade: 300, pago: 3220, saldo: 3882, proventos: 59.8, lucro: 100, parte: 100, precoAtual: 12.94 });
    expect(itsa.precoMedio).toBeCloseTo(10.733, 2);
    expect(itsa.variacao).toBeCloseTo(20.56, 2);
    expect(itsa.rentabilidade).toBeCloseTo(25.52, 2);
    expect(carteira.total).toBe(3882);
    expect(carteira.variacao).toBeCloseTo(20.56, 2);
    expect(carteira.rentabilidade).toBeCloseTo(25.52, 2);
  });

  it("deixa de fora ativo todo vendido, data futura e reserva de emergência", () => {
    const carteira = montar(
      [
        compra("VALE3", "2026-08-01", 600, 10),
        venda("VALE3", "2026-09-01", 900, 10),
        provento("VALE3", "2026-08-15", 50),
        compra("Reserva", "2026-08-01", 5000, null, "Reserva de emergência"),
        compra("PETR4", "2026-10-01", 400, 10),
        compra("PETR4", "2027-02-01", 400, 10),
        provento("PETR4", "2027-02-10", 30),
      ],
      { VALE3: 90, PETR4: 40 },
    )!;

    expect(carteira.ativos.map(({ nome, quantidade, proventos }) => [nome, quantidade, proventos])).toEqual([["PETR4", 10, 0]]);
    expect(carteira.rentabilidade).toBe(0);
  });

  it("conta pelo valor pago o ativo sem preço ou sem quantidade", () => {
    const carteira = montar(
      [compra("Bitcoin", "2026-08-01", 500, 0.001, "Criptomoedas"), compra("PETR4", "2026-08-01", 400, null), compra("PETR4", "2026-09-01", 300, 10), compra("MXRF11", "2026-09-01", 100, 10)],
      { PETR4: 40, MXRF11: 12 },
    )!;

    expect(carteira.ativos.map(({ nome, quantidade, precoMedio, saldo, variacao, rentabilidade }) => ({ nome, quantidade, precoMedio, saldo, variacao, rentabilidade }))).toEqual([
      { nome: "PETR4", quantidade: null, precoMedio: null, saldo: 700, variacao: null, rentabilidade: null },
      { nome: "Bitcoin", quantidade: 0.001, precoMedio: 500_000, saldo: 500, variacao: null, rentabilidade: null },
      { nome: "MXRF11", quantidade: 10, precoMedio: 10, saldo: 120, variacao: 20, rentabilidade: 20 },
    ]);
    expect(carteira.total).toBe(1320);
    expect(carteira.variacao).toBeCloseTo((20 / 1300) * 100, 5);
  });

  it("sem nenhum preço não diz quanto rendeu, e nome igual ao de um método não vira preço", () => {
    const carteira = montar([compra("constructor", "2026-08-01", 500, 1)])!;
    expect(carteira).toMatchObject({ total: 500, variacao: null, rentabilidade: null });
    expect(carteira.ativos[0].precoAtual).toBeNull();
  });

  it("é nula para quem não tem ativo nenhum", () => {
    expect(montar([provento("PETR4", "2026-08-01", 10)])).toBeNull();
  });
});

describe("montarVendas", () => {
  it("lista da mais nova para a mais antiga e soma só as que têm cálculo", () => {
    const vendas = montarVendas(
      [
        compra("PETR4", "2026-05-01", 984.67, 30),
        compra("VALE3", "2026-05-01", 600, 10),
        venda("PETR4", "2026-06-01", 962, 30),
        venda("VALE3", "2026-07-01", 700, 10),
        venda("WEGE3", "2026-08-01", 300, null),
        venda("VALE3", "2027-08-01", 300, 1),
      ],
      HOJE,
    );
    expect(vendas.linhas.map(({ nome, pago, lucro }) => [nome, pago, lucro])).toEqual([
      ["WEGE3", null, null],
      ["VALE3", 600, 100],
      ["PETR4", 984.67, -22.67],
    ]);
    expect(vendas.lucro).toBe(77.33);
    expect(montarVendas([venda("WEGE3", "2026-08-01", 300, null)], HOJE).lucro).toBeNull();
  });
});
