import { describe, expect, it } from "vitest";

import { lerArquivo, listarArquivos } from "../test/arquivos";

// Todo valor passa pelos formatadores, que usam a moeda da conta. Ficam em real só a página aberta
// do Conheça, com exemplos, e os limites da Receita Federal no Imposto de Renda.
const PODEM_TER_REAL = ["src/Components/ExemplosDoOctapod.tsx", "src/Utils/impostoDeRenda.ts"];

const semComentarios = (codigo: string) => codigo.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

describe("moeda da conta", () => {
  it('nenhum código do site escreve "R$" à mão', () => {
    const arquivos = listarArquivos("src", (caminho) => /\.tsx?$/.test(caminho) && !/\.test\.tsx?$/.test(caminho) && !caminho.startsWith("src/test/"));
    expect(arquivos.length).toBeGreaterThan(50);

    const comReal = arquivos.filter((caminho) => !PODEM_TER_REAL.includes(caminho) && semComentarios(lerArquivo(caminho)).includes("R$"));

    expect(comReal).toEqual([]);
  });
});
