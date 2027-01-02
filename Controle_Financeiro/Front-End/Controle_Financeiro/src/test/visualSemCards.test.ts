import { describe, expect, it } from "vitest";

import { lerArquivo, listarArquivos } from "./arquivos";

const telas = listarArquivos("src", (c) => c.endsWith(".tsx") && !c.endsWith(".test.tsx"));
const comTexto = (texto: RegExp) => telas.filter((c) => texto.test(lerArquivo(c)));

// As regras estão no DESIGN.md, na raiz do repositório.
describe("visual sem cards", () => {
  it("nenhum bloco das telas tem sombra de card: só as janelas e a caixinha do gráfico", () => {
    expect(comTexto(/shadow-lg shadow-abismo\/25/)).toEqual(["src/Components/CaixaDoMes.tsx", "src/Components/CardSecao.tsx"]);
  });

  it("nenhum título tem degradê", () => {
    expect(comTexto(/titulo-degrade|bg-clip-text/)).toEqual([]);
    expect(lerArquivo("src/index.css")).not.toMatch(/background-clip: text/);
  });

  it("nenhum texto é escrito em maiúsculas com letras espaçadas", () => {
    expect(comTexto(/(?<!first-letter:)uppercase/)).toEqual([]);
  });

  it("só o cabeçalho, o rodapé e as telas sem menu têm o fundo azul da página inteira", () => {
    expect(comTexto(/min-h-screen[^"]*bg-oceano/)).toEqual(["src/Components/PaginaAberta.tsx", "src/Components/TelaCentral.tsx", "src/Components/layout.tsx"]);
  });
});
