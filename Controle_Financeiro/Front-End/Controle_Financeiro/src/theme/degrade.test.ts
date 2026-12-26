import { describe, expect, it } from "vitest";

import { lerArquivo } from "../test/arquivos";
import { cores, coresEscuras, letrasEscuras, type NomeCor } from "./cores";

const canaisDoHex = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const canais = (nome: NomeCor) => canaisDoHex(cores[nome]);

function luminancia(rgb: number[]) {
  const [r, g, b] = rgb.map((canal) => {
    const c = canal / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: number[], b: number[]) {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

const css = lerArquivo("src/index.css");
const regra = (nome: string) => css.slice(css.indexOf(`@utility ${nome} {`)).split("\n}")[0];

describe("títulos em degradê", () => {
  it.each<[string, NomeCor, NomeCor, NomeCor[]]>([
    ["titulo-degrade", "tinta", "investimento", ["branco"]],
    ["degrade-claro", "branco", "tinta-clara", ["abismo", "oceano"]],
  ])("%s tem contraste de 4,5:1 em todo o degradê", (nome, de, ate, fundos) => {
    const variavel = (cor: NomeCor) => (nome === "titulo-degrade" ? `var(--text-color-${cor})` : `var(--color-${cor === "branco" ? "white" : cor})`);
    expect(regra(nome)).toContain(`linear-gradient(90deg, ${variavel(de)}, ${variavel(ate)}, ${variavel(de)})`);

    for (let passo = 0; passo <= 10; passo++) {
      const cor = canais(de).map((canal, i) => canal + ((canais(ate)[i] - canal) * passo) / 10);
      for (const fundo of fundos) expect(contraste(cor, canais(fundo))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("titulo-degrade tem contraste de 4,5:1 também no modo escuro", () => {
    const [de, ate] = [canaisDoHex(letrasEscuras.tinta), canaisDoHex(letrasEscuras.investimento)];
    for (let passo = 0; passo <= 10; passo++) {
      const cor = de.map((canal, i) => canal + ((ate[i] - canal) * passo) / 10);
      expect(contraste(cor, canaisDoHex(coresEscuras.superficie))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("para com movimento reduzido", () => {
    expect(regra("titulo-degrade")).toMatch(/prefers-reduced-motion: reduce\) \{\s*animation: none;/);
  });
});
