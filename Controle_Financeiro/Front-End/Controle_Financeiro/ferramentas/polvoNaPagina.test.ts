import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { comPolvoNaPagina } from "./polvoNaPagina";
import { politicaDeConteudo } from "./politicaDeConteudo";

const svg = readFileSync("public/favicon.svg", "utf-8");

describe("comPolvoNaPagina", () => {
  it("troca o arquivo pelo próprio desenho, e só na imagem de abertura", () => {
    const original = readFileSync("index.html", "utf-8");
    const pagina = comPolvoNaPagina(original, svg);
    const [, desenho] = pagina.match(/<img src="data:image\/svg\+xml;base64,([^"]+)" alt="Abrindo o Octapod"/)!;

    expect(Buffer.from(desenho, "base64").toString()).toBe(svg);
    expect(pagina.replace(`data:image/svg+xml;base64,${desenho}`, "/favicon.svg")).toBe(original);
  });

  it("quebra o build se a imagem sair do index.html", () => {
    expect(() => comPolvoNaPagina("<body></body>", svg)).toThrow("favicon.svg");
  });
});

it("a política de conteúdo aceita a imagem dentro da página", () => {
  expect(politicaDeConteudo().split("; ")).toContain("img-src 'self' data:");
});

it("o build usa o plugin", () => {
  expect(readFileSync("vite.config.ts", "utf-8")).toContain("polvoNaPagina(),");
});
