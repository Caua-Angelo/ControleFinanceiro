import { describe, expect, it } from "vitest";
import { partesDaBarra, sobraDoMes } from "./barraReceita";

describe("partesDaBarra", () => {
  it("pinta de vermelho só a parte da receita que foi gasta", () => {
    expect(partesDaBarra(1000, 250)).toEqual({ gasto: 250, sobra: 750, percentualGasto: 25 });
  });

  it("calcula 60% quando a despesa é 60% da receita", () => {
    expect(partesDaBarra(5000, 3000)).toEqual({ gasto: 3000, sobra: 2000, percentualGasto: 60 });
  });

  it("deixa a barra toda vermelha quando a despesa passa da receita", () => {
    expect(partesDaBarra(1000, 1500)).toEqual({ gasto: 1500, sobra: 0, percentualGasto: 150 });
  });

  it("não calcula percentual em mês sem receita", () => {
    expect(partesDaBarra(0, 300)).toEqual({ gasto: 300, sobra: 0, percentualGasto: null });
  });

  it("mostra a barra toda verde quando não houve despesa", () => {
    expect(partesDaBarra(800, 0)).toEqual({ gasto: 0, sobra: 800, percentualGasto: 0 });
  });
});

describe("sobraDoMes", () => {
  it("desconta despesas e investimentos da receita", () => {
    expect(sobraDoMes(6200, 2900, 500)).toBe(2800);
  });

  it("fica negativa quando gastos e investimentos passam da receita", () => {
    expect(sobraDoMes(1000, 700, 500)).toBe(-200);
  });

  it("fecha em zero exato com centavos quebrados", () => {
    expect(sobraDoMes(0.3, 0.1, 0.2)).toBe(0);
    expect(sobraDoMes(0.8, 0.7, 0.1)).toBe(0);
  });
});
