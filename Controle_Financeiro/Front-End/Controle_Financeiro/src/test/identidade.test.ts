import { describe, expect, it } from "vitest";
import { lerArquivo, listarArquivos } from "./arquivos";

const ehTeste = (caminho: string) => /\.test\.tsx?$/.test(caminho) || caminho.startsWith("src/test/");
const codigo = listarArquivos("src", (c) => /\.tsx?$/.test(c) && !ehTeste(c));

describe("identidade visual Octapod", () => {
  it("encontra os arquivos de código do front", () => {
    expect(codigo).toContain("src/Components/layout.tsx");
  });

  it("não tem cor em hex fora de src/theme/cores.ts", () => {
    const comHex = codigo
      .filter((c) => c !== "src/theme/cores.ts")
      .flatMap((c) =>
        lerArquivo(c)
          .split("\n")
          .map((linha, i) => ({ c, i: i + 1, linha }))
          .filter(({ linha }) => /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])/.test(linha) && !/^\s*\/\//.test(linha)),
      )
      .map(({ c, i, linha }) => `${c}:${i}: ${linha.trim()}`);

    expect(comHex).toEqual([]);
  });

  it("não mostra o nome antigo em nenhuma tela", () => {
    const comNomeAntigo = codigo.filter((c) => /Controle Financeiro/i.test(lerArquivo(c)));

    expect(comNomeAntigo).toEqual([]);
    expect(lerArquivo("index.html")).not.toMatch(/controle[- ]financeiro/i);
  });
});
