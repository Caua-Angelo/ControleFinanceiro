import { describe, expect, it } from "vitest";

import { lerArquivo, listarArquivos } from "../test/arquivos";

const css = lerArquivo("src/index.css");
const regra = (nome: string) => css.slice(css.indexOf(`@utility ${nome} {`)).split("\n}")[0];
const telas = listarArquivos("src", (c) => c.endsWith(".tsx") && !c.endsWith(".test.tsx") && !c.startsWith("src/Components/reactBits/"));

describe("reação dos botões ao mouse", () => {
  it("todo botão roxo usa botao-cheio", () => {
    const semClasse = telas.flatMap((c) =>
      lerArquivo(c)
        .split("\n")
        .filter((linha) => linha.includes("hover:bg-tinta-escura") && !linha.includes("botao-cheio"))
        .map((linha) => `${c}: ${linha.trim()}`),
    );

    expect(semClasse).toEqual([]);
  });

  it.each(["botao-cheio", "botao-contorno"])("%s sobe com o mouse, afunda no clique, ignora botão desligado e para com movimento reduzido", (nome) => {
    expect(regra(nome)).toMatch(/hover: hover\) \{\s*&:hover:not\(:disabled\) \{\s*translate: 0 -2px;/);
    expect(regra(nome)).toMatch(/&:active:not\(:disabled\) \{[^}]*scale: 0\.97;/);
    expect(regra(nome)).toMatch(/prefers-reduced-motion: reduce\) \{\s*translate: none !important;\s*scale: none !important;/);
  });
});
