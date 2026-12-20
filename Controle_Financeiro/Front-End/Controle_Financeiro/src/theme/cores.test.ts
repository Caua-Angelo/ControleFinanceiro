import { describe, expect, it } from "vitest";
import { lerArquivo } from "../test/arquivos";
import { cores } from "./cores";

const css = lerArquivo("src/index.css");

function tokensDoTema(): Record<string, string> {
  const tema = css.match(/@theme\s*{([\s\S]*?)}/);
  expect(tema, "index.css precisa ter um bloco @theme").not.toBeNull();
  const tokens: Record<string, string> = {};
  for (const [, nome, valor] of tema![1].matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    tokens[nome] = valor.toUpperCase();
  }
  return tokens;
}

describe("paleta Octapod", () => {
  it("tem em cores.ts os mesmos valores do @theme do index.css", () => {
    const tokens = tokensDoTema();
    const { branco, ...doTema } = cores;
    expect(branco).toBe("#FFFFFF");
    expect(tokens).toEqual(Object.fromEntries(Object.entries(doTema).map(([k, v]) => [k, v.toUpperCase()])));
  });

  it("usa Sora como fonte padrão", () => {
    expect(css).toMatch(/--font-sans:\s*"Sora"/);
  });
});
