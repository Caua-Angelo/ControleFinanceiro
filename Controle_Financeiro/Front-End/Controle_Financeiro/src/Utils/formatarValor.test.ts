import { describe, expect, it } from "vitest";

import { formatarPercentual, formatarValor, formatarValorCurto, PERCENTUAL_OCULTO, VALOR_OCULTO } from "./formatarValor";

describe("formatarValor", () => {
  it("formata em reais quando visível", () => {
    expect(formatarValor(1234.5)).toMatch(/^R\$\s1\.234,50$/);
  });

  it("troca por R$ •••• quando oculto", () => {
    expect(formatarValor(1234.5, { oculto: true })).toBe(VALOR_OCULTO);
    expect(VALOR_OCULTO).toBe("R$ ••••");
  });
});

describe("formatarValorCurto", () => {
  it("mostra os centavos e encurta de um bilhão em diante", () => {
    const texto = (valor: number) => formatarValorCurto(valor).replace(/\s/g, " ");
    expect([1213.4, 5_600_064.1, 1_254_000_000].map(texto)).toEqual(["R$ 1.213,40", "R$ 5.600.064,10", "R$ 1,25 bi"]);
    expect(formatarValorCurto(1213, { oculto: true })).toBe(VALOR_OCULTO);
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
