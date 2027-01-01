import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { politicaDeConteudo } from "./politicaDeConteudo";
import { hashDoScript, scriptDoTema } from "./temaNaPagina";

const regra = (politica: string, nome: string) => politica.split("; ").find((r) => r.startsWith(`${nome} `));

describe("politicaDeConteudo", () => {
  it("só deixa mandar dados para o site, a API e o GitHub", () => {
    const politica = politicaDeConteudo("https://api.exemplo.com/api");

    expect(regra(politica, "connect-src")).toBe("connect-src 'self' https://api.github.com https://api.exemplo.com");
  });

  it("aceita imagens do próprio site e da API, que entrega os logos da carteira", () => {
    expect(regra(politicaDeConteudo("https://api.exemplo.com/api"), "img-src")).toBe("img-src 'self' data: https://api.exemplo.com");
    expect(regra(politicaDeConteudo(undefined), "img-src")).toBe("img-src 'self' data:");
  });

  it("só aceita scripts do próprio site e o do tema, pelo hash", () => {
    expect(regra(politicaDeConteudo("https://api.exemplo.com"), "script-src")).toBe(`script-src 'self' ${hashDoScript(scriptDoTema())}`);
  });

  it.each([undefined, "", "/api"])("sem endereço completo da API (%s), libera só o próprio site e o GitHub", (url) => {
    expect(regra(politicaDeConteudo(url), "connect-src")).toBe("connect-src 'self' https://api.github.com");
  });
});

describe("vercel.json", () => {
  const vercel = JSON.parse(readFileSync("vercel.json", "utf-8"));
  const cabecalhos = Object.fromEntries(vercel.headers[0].headers.map((h: { key: string; value: string }) => [h.key, h.value]));

  it("aplica as proteções em todas as páginas", () => {
    expect(vercel.headers[0].source).toBe("/(.*)");
    expect(cabecalhos).toMatchObject({
      "Content-Security-Policy": "frame-ancestors 'none'",
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
  });
});
