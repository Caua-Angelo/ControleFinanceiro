import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

const MARCACAO = '<img src="/favicon.svg"';

export function comPolvoNaPagina(html: string, svg: string): string {
  if (!html.includes(MARCACAO)) throw new Error(`O index.html não tem ${MARCACAO}`);
  return html.replace(MARCACAO, `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}"`);
}

/** Põe o polvo de abertura dentro da página. Como arquivo separado, ele só baixava depois do código do site. */
export function polvoNaPagina(): Plugin {
  return {
    name: "polvo-na-pagina",
    apply: "build",
    transformIndexHtml: { order: "post", handler: (html) => comPolvoNaPagina(html, readFileSync("public/favicon.svg", "utf-8")) },
  };
}
