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

  // Cor misturada com branco, como o Tailwind faz com `bg-receita/6` sobre um card branco.
  function tingido(cor: NomeCor, opacidade: number) {
    const hex = cores[cor];
    const canal = (i: number) => Math.round(parseInt(hex.slice(i, i + 2), 16) * opacidade + 255 * (1 - opacidade));
    return "#" + [1, 3, 5].map((i) => canal(i).toString(16).padStart(2, "0")).join("");
  }

  // Indicadores do Resumo: fundo levemente tingido da própria cor (6%), valor na cor forte e rótulo em texto-suave.
  const indicadores: NomeCor[] = ["receita", "despesa", "investimento"];

  it.each(indicadores)("valor e rótulo do indicador de %s têm pelo menos 4,5:1 sobre o fundo tingido", (cor) => {
    expect(contraste(cores[cor], tingido(cor, 0.06))).toBeGreaterThanOrEqual(4.5);
    expect(contraste(cores["texto-suave"], tingido(cor, 0.06))).toBeGreaterThanOrEqual(4.5);
  });

  // Linhas de Últimas transações: fundo espuma com valores em verde, vermelho e azul.
  it.each(["receita", "despesa", "investimento", "abismo"] as NomeCor[])("%s sobre espuma tem pelo menos 4,5:1", (cor) => {
    expect(contraste(cores[cor], cores.espuma)).toBeGreaterThanOrEqual(4.5);
  });

  // Ícone branco sobre o quadrado de cor forte dos indicadores.
  it.each(["receita", "despesa", "investimento"] as NomeCor[])("branco sobre %s tem pelo menos 4,5:1", (cor) => {
    expect(contraste(cores.branco, cores[cor])).toBeGreaterThanOrEqual(4.5);
  });
});
