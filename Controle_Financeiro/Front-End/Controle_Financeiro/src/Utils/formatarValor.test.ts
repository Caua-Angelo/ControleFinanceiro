import { describe, expect, it } from "vitest";

import { formatarPercentual, formatarValor, formatarValorCurto, PERCENTUAL_OCULTO, valorOculto } from "./formatarValor";
import { definirMoeda } from "./moeda";

describe("formatarValor", () => {
  it("formata em reais quando visível", () => {
    expect(formatarValor(1234.5)).toMatch(/^R\$\s1\.234,50$/);
  });

  it("troca por R$ •••• quando oculto", () => {
    expect(formatarValor(1234.5, { oculto: true })).toBe("R$ ••••");
    expect(valorOculto()).toBe("R$ ••••");
  });

  it("usa a moeda da conta, com os números no formato brasileiro", () => {
    const texto = (valor: number, oculto = false) => formatarValor(valor, { oculto }).replace(/\s/g, " ");
    definirMoeda("USD");
    expect(texto(1234.5)).toBe("US$ 1.234,50");
    definirMoeda("EUR");
    expect(texto(1234.5)).toBe("€ 1.234,50");
    definirMoeda("GBP");
    expect(texto(1234.5)).toBe("£ 1.234,50");
    expect(texto(1234.5, true)).toBe("£ ••••");
  });

  it("a moeda passada vale mais que a da conta", () => {
    definirMoeda("USD");
    expect(formatarValor(10, { moeda: "BRL" }).replace(/\s/g, " ")).toBe("R$ 10,00");
  });
});

describe("formatarValorCurto", () => {
  it("mostra os centavos e encurta de um bilhão em diante", () => {
    const texto = (valor: number) => formatarValorCurto(valor).replace(/\s/g, " ");
    expect([1213.4, 5_600_064.1, 1_254_000_000].map(texto)).toEqual(["R$ 1.213,40", "R$ 5.600.064,10", "R$ 1,25 bi"]);
    expect(formatarValorCurto(1213, { oculto: true })).toBe(valorOculto());
    definirMoeda("EUR");
    expect(texto(1_254_000_000)).toBe("€ 1,25 bi");
  });
});

describe("formatarPercentual", () => {
  it("mostra a porcentagem inteira", () => {
    expect(formatarPercentual(62.4)).toBe("62%");
  });

  it("troca por ••% quando oculto", () => {
    expect(formatarPercentual(62, { oculto: true })).toBe(PERCENTUAL_OCULTO);
  });
});
