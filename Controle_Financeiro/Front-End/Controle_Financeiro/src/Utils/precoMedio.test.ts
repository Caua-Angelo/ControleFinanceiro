import { describe, expect, it } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { calcularVendas, comCustoDasVendas, simularVenda } from "./precoMedio";

const base = { usuarioId: 1, usuarioNome: "Cauã", categoriaId: 1 };
let proximoId = 1;
const compra = (descricao: string, data: string, valor: number, quantidade: number | null, categoriaDescricao = "Ações e fundos"): TransacaoResponse => ({
  ...base,
  id: proximoId++,
  descricao,
  data,
  valor,
  quantidade,
  tipo: 3,
  categoriaDescricao,
  finalidadeCategoria: Finalidade.Investimento,
});
const venda = (descricao: string, data: string, valor: number, quantidade: number | null): TransacaoResponse => ({
  ...base,
  id: proximoId++,
  descricao,
  data,
  valor,
  quantidade,
  tipo: 1,
  categoriaDescricao: "Vendas",
  finalidadeCategoria: Finalidade.Receita,
});

describe("preço médio", () => {
  it("dá o custo da venda pelo preço médio das compras, sem a venda mudar o preço médio", () => {
    const vendaParcial = venda("PETR4", "2026-11-10", 150, 5);
    const resto = venda("PETR4", "2026-12-10", 600, 15);
    const resultados = calcularVendas([
      compra("PETR4", "2026-10-01", 200, 10),
      compra("petr4", "2026-10-15", 300, 10),
      vendaParcial,
      resto,
    ]);

    expect(resultados.get(vendaParcial.id)).toEqual({ calculada: true, custo: 125, precoMedio: 25, posicao: 20, categoria: "Ações e fundos" });
    expect(resultados.get(resto.id)).toMatchObject({ calculada: true, custo: 375, posicao: 15 });
  });

  it("começa um preço médio novo depois de vender tudo", () => {
    const segunda = venda("BBAS3", "2026-12-20", 450, 10);
    const resultados = calcularVendas([
      compra("BBAS3", "2026-10-01", 200, 10),
      venda("BBAS3", "2026-10-20", 250, 10),
      compra("BBAS3", "2026-11-01", 400, 10),
      segunda,
    ]);

    expect(resultados.get(segunda.id)).toMatchObject({ calculada: true, custo: 400, precoMedio: 40 });
  });

  it("conta a compra do mesmo dia antes da venda", () => {
    const vendaNoDia = venda("VALE3", "2026-12-01", 70, 1);
    const resultados = calcularVendas([vendaNoDia, compra("VALE3", "2026-12-01", 60, 1)]);

    expect(resultados.get(vendaNoDia.id)).toMatchObject({ calculada: true, custo: 60 });
  });

  it("aceita frações de cripto", () => {
    const vendaDeBtc = venda("BTC", "2026-12-01", 300, 0.0005);
    const resultados = calcularVendas([compra("BTC", "2026-11-01", 500, 0.001, "Criptomoedas"), vendaDeBtc]);

    expect(resultados.get(vendaDeBtc.id)).toMatchObject({ calculada: true, custo: 250, categoria: "Criptomoedas" });
  });

  it("fica sem cálculo quando falta quantidade, e as vendas seguintes também", () => {
    const semQuantidade = venda("ITSA4", "2026-11-01", 100, null);
    const depois = venda("ITSA4", "2026-12-01", 100, 2);
    const resultados = calcularVendas([compra("ITSA4", "2026-10-01", 100, 10), semQuantidade, depois]);

    expect(resultados.get(semQuantidade.id)).toMatchObject({ calculada: false, motivo: "venda-sem-quantidade" });
    expect(resultados.get(depois.id)).toMatchObject({ calculada: false, motivo: "faltam-quantidades", semQuantidade: 1 });
  });

  it("fica sem cálculo com compra anterior sem quantidade", () => {
    const vendaDepois = venda("TAEE11", "2026-12-01", 100, 1);
    const resultados = calcularVendas([compra("TAEE11", "2026-10-01", 100, null), compra("TAEE11", "2026-11-01", 100, 3), vendaDepois]);

    expect(resultados.get(vendaDepois.id)).toEqual({ calculada: false, motivo: "faltam-quantidades", semQuantidade: 1, posicao: null });
  });

  it("fica sem cálculo vendendo mais do que tinha ou sem compra antes", () => {
    const demais = venda("KLBN11", "2026-12-01", 100, 11);
    const semCompra = venda("WEGE3", "2026-12-01", 100, 1);
    const resultados = calcularVendas([compra("KLBN11", "2026-10-01", 100, 10), demais, semCompra]);

    expect(resultados.get(demais.id)).toEqual({ calculada: false, motivo: "mais-que-a-posicao", semQuantidade: 0, posicao: 10 });
    expect(resultados.get(semCompra.id)).toMatchObject({ calculada: false, motivo: "sem-compras" });
  });

  it("coloca o custo nas vendas calculadas e deixa o resto igual", () => {
    const comprada = compra("MXRF11", "2026-10-01", 100, 10);
    const vendida = venda("MXRF11", "2026-11-01", 60, 5);
    const lista = comCustoDasVendas([comprada, vendida]);

    expect(lista[0]).toBe(comprada);
    expect(lista[1]).toMatchObject({ custoDaVenda: 50, categoriaDaCompra: "Ações e fundos" });
  });

  it("simula a venda do formulário sem contar a própria venda em edição", () => {
    const comprada = compra("PETR4", "2026-10-01", 200, 10);
    const lancada = venda("PETR4", "2026-11-01", 250, 10);

    expect(simularVenda([comprada, lancada], { id: lancada.id, descricao: "PETR4", data: "2026-11-01", valor: 250, quantidade: 10 })).toMatchObject({
      calculada: true,
      custo: 200,
    });
    expect(simularVenda([comprada, lancada], { descricao: "PETR4", data: "2026-12-01", valor: 10, quantidade: 1 })).toMatchObject({
      calculada: false,
      motivo: "sem-compras",
    });
  });
});
