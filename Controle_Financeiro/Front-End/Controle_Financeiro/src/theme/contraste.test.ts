import { describe, expect, it } from "vitest";
import { contraste } from "./contraste";
import { cores, type NomeCor } from "./cores";

describe("contraste", () => {
  it("calcula os extremos da escala WCAG", () => {
    expect(contraste("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
    expect(contraste("#123456", "#123456")).toBeCloseTo(1, 5);
  });

  const pares: [NomeCor, NomeCor][] = [
    ["branco", "abismo"],
    ["branco", "oceano"],
    ["branco", "tinta"],
    ["branco", "tinta-escura"],
    ["branco", "despesa"],
    ["tinta-clara", "abismo"],
    ["tinta-clara", "oceano"],
    ["receita-clara", "abismo"],
    ["despesa-clara", "abismo"],
    ["abismo", "espuma"],
    ["texto-suave", "branco"],
    ["texto-suave", "espuma"],
    ["receita", "branco"],
    ["despesa", "branco"],
    ["investimento", "branco"],
    ["investimento", "espuma"],
  ];

  it.each(pares)("%s sobre %s tem pelo menos 4,5:1 (WCAG AA)", (texto, fundo) => {
    expect(contraste(cores[texto], cores[fundo])).toBeGreaterThanOrEqual(4.5);
  });
});
