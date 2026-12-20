import { describe, expect, it } from "vitest";
import { partesDaBarra } from "./barraReceita";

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
