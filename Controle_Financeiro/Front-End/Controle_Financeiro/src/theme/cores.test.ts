import { describe, expect, it } from "vitest";
import { lerArquivo } from "../test/arquivos";
import { cores, coresEscuras, letrasEscuras } from "./cores";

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

  it("tem em cores.ts os mesmos valores do modo escuro do index.css", () => {
    const bloco = css.match(/\[data-tema="escuro"\]\s*{([\s\S]*?)\n}/)![1];
    const ler = (prefixo: string) => Object.fromEntries([...bloco.matchAll(new RegExp(`^\\s*--${prefixo}-([a-z-]+): (#[0-9A-F]{6});`, "gm"))].map(([, nome, valor]) => [nome, valor]));
    const mudaram = Object.fromEntries(Object.entries(coresEscuras).filter(([nome, valor]) => valor !== cores[nome as keyof typeof cores]));

    expect(ler("color")).toEqual(mudaram);
    expect(ler("text-color")).toEqual(letrasEscuras);
    expect(bloco).toContain("color-scheme: dark;");
  });

  it("no modo claro, letras e fundos têm a mesma cor", () => {
    for (const nome of Object.keys(letrasEscuras)) expect(css).toContain(`--text-color-${nome}: var(--color-${nome});`);
  });

  it("os contornos usam as cores das barras", () => {
    for (const nome of ["tinta", "receita", "despesa"]) expect(css).toContain(`--border-color-${nome}: var(--color-barra-${nome});`);
  });

  it("usa Sora como fonte padrão", () => {
    expect(css).toMatch(/--font-sans:\s*"Sora"/);
  });
});
