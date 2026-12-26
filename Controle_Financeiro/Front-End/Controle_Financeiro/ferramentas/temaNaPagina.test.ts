import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { build } from "vite";
import { describe, expect, it } from "vitest";

import { comTemaNaPagina, hashDoScript, scriptDoTema } from "./temaNaPagina";

describe("comTemaNaPagina", () => {
  it("troca o arquivo do index.html pelo próprio script", () => {
    const pagina = comTemaNaPagina(readFileSync("index.html", "utf-8"), scriptDoTema());

    expect(pagina).not.toContain('src="/tema.js"');
    expect(pagina).toContain(`<script>${scriptDoTema()}</script>`);
  });

  it("não muda um script que tem cifrão", () => {
    expect(comTemaNaPagina('<script src="/tema.js"></script>', "a('$&')")).toBe("<script>a('$&')</script>");
  });

  it("quebra o build se a marcação sair do index.html, em vez de abrir sem o tema", () => {
    expect(() => comTemaNaPagina("<head></head>", "a()")).toThrow("tema.js");
  });

  it("não aceita um script que fecharia a marcação antes da hora", () => {
    expect(() => comTemaNaPagina('<script src="/tema.js"></script>', "'</script>'")).toThrow("</script");
  });
});

it("calcula o hash no formato da política de conteúdo", () => {
  // Valor de exemplo da especificação da CSP.
  expect(hashDoScript("alert('Hello, world.');")).toBe("'sha256-qznLcsROx4GACP2dm0UCKCzCG+HiZ1guq6ZZDob/Tng='");
});

it("na página montada, o hash liberado é o do script que foi junto", async () => {
  const resultado = await build({ logLevel: "silent", build: { write: false } });
  const saida = (Array.isArray(resultado) ? resultado : [resultado]).flatMap((r) => ("output" in r ? r.output : []));
  const pagina = saida.find((arquivo) => arquivo.fileName === "index.html");
  const html = String(pagina && "source" in pagina ? pagina.source : "").replaceAll("&#39;", "'");

  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((s) => s[1]);
  expect(scripts).toHaveLength(1);

  expect(html).toContain(`script-src 'self' 'sha256-${createHash("sha256").update(scripts[0]).digest("base64")}';`);

  const fonte = html.match(/<link rel="preload" as="font"[^>]* href="([^"]+)"/)?.[1];
  expect(saida.map((arquivo) => `/${arquivo.fileName}`)).toContain(fonte);
}, 60_000);
