import { describe, expect, it } from "vitest";
import { formatarEixoMoeda } from "./eixoMoeda";

describe("formatarEixoMoeda", () => {
  it("fica sem números quando os valores estão escondidos", () => {
    expect(formatarEixoMoeda(8000, { oculto: true })).toBe("");
  });

  it("mostra valores abaixo de mil sem casas decimais", () => {
    expect(formatarEixoMoeda(0)).toBe("R$ 0");
    expect(formatarEixoMoeda(350)).toBe("R$ 350");
  });

  it("encurta milhares para caber no eixo do celular", () => {
    expect(formatarEixoMoeda(1500)).toBe("R$ 1,5 mil");
    expect(formatarEixoMoeda(8000)).toBe("R$ 8 mil");
    expect(formatarEixoMoeda(12400)).toBe("R$ 12 mil");
  });

  it("mantém o sinal de valores negativos", () => {
    expect(formatarEixoMoeda(-2000)).toBe("-R$ 2 mil");
  });
});
