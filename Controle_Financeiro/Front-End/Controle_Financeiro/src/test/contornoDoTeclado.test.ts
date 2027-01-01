import { describe, expect, it } from "vitest";

import { contraste } from "../theme/contraste";
import { lerArquivo, listarArquivos } from "./arquivos";

// O WAVE e o Lighthouse não medem o contorno de quem navega com a tecla Tab. O recomendado é 3:1 com o fundo em volta.
const [claro, escuro] = lerArquivo("src/index.css").split('\n[data-tema="escuro"] {');
const cor = (css: string, nome: string) => css.match(new RegExp(`--color-${nome}: (#[0-9A-F]{6});`))![1];

describe("contorno do teclado", () => {
  it("usa a cor das barras, que muda com o modo", () => {
    // Nos dois blocos: uma região escura dentro da página clara não recalcula o valor herdado.
    for (const bloco of [claro, escuro]) expect(bloco).toContain("--ring-color-tinta: var(--color-barra-tinta);");
  });

  it.each(["superficie", "espuma"])("no modo claro tem pelo menos 3:1 sobre %s", (fundo) => {
    expect(contraste(cor(claro, "barra-tinta"), cor(claro, fundo))).toBeGreaterThanOrEqual(3);
  });

  it.each(["superficie", "abismo", "oceano"])("no modo escuro e nas áreas escuras tem pelo menos 3:1 sobre %s", (fundo) => {
    expect(contraste(cor(escuro, "barra-tinta"), cor(escuro, fundo))).toBeGreaterThanOrEqual(3);
  });

  it("nenhuma tela deixa o contorno roxo transparente", () => {
    const telas = listarArquivos("src", (caminho) => /\.tsx?$/.test(caminho) && !caminho.includes(".test."));
    expect(telas.filter((tela) => /focus-visible:ring-tinta(-clara)?\/\d/.test(lerArquivo(tela)))).toEqual([]);
  });
});
