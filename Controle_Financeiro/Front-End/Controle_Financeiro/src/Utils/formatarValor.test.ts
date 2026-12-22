import { describe, expect, it } from "vitest";

import { formatarPercentual, formatarValor, PERCENTUAL_OCULTO, VALOR_OCULTO } from "./formatarValor";

describe("formatarValor", () => {
  it("formata em reais quando visível", () => {
    expect(formatarValor(1234.5)).toMatch(/^R\$\s1\.234,50$/);
  });

  it("troca por R$ •••• quando oculto", () => {
    expect(formatarValor(1234.5, { oculto: true })).toBe(VALOR_OCULTO);
    expect(VALOR_OCULTO).toBe("R$ ••••");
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
