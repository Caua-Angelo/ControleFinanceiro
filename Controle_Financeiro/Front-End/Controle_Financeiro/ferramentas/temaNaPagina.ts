import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

const MARCACAO = '<script src="/tema.js"></script>';

/** O script de public/tema.js. O navegador troca as quebras de linha do Windows antes de conferir o hash; aqui também. */
export function scriptDoTema(): string {
  return readFileSync("public/tema.js", "utf-8").replaceAll("\r\n", "\n");
}

/** Libera na política de conteúdo só um script com exatamente este texto. */
export function hashDoScript(script: string): string {
  return `'sha256-${createHash("sha256").update(script).digest("base64")}'`;
}

export function comTemaNaPagina(html: string, script: string): string {
  if (!html.includes(MARCACAO)) throw new Error(`O index.html não tem ${MARCACAO}`);
  if (script.includes("</script")) throw new Error("O script do tema não pode ter </script");
  return html.replace(MARCACAO, () => `<script>${script}</script>`);
}

/** Põe o script do tema dentro da página. Como arquivo separado, ele segurava o começo de todos os outros downloads. */
export function temaNaPagina(): Plugin {
  return {
    name: "tema-na-pagina",
    apply: "build",
    transformIndexHtml: { order: "post", handler: (html) => comTemaNaPagina(html, scriptDoTema()) },
  };
}
