import type { HtmlTagDescriptor, Plugin } from "vite";

export function linksDaFonte(arquivos: string[]): HtmlTagDescriptor[] {
  const fontes = arquivos.filter((arquivo) => arquivo.endsWith(".woff2"));
  if (fontes.length === 0) throw new Error("O build não gerou o arquivo da fonte");

  return fontes.map((fonte) => ({
    tag: "link",
    // O navegador só aproveita a fonte adiantada se o pedido tiver crossorigin, mesmo vindo do próprio site.
    attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: true, href: `/${fonte}` },
    injectTo: "head",
  }));
}

/** Baixa a fonte junto com a página. Sem isso, ela só começaria depois do CSS e do primeiro texto na tela. */
export function adiantarFonte(): Plugin {
  return {
    name: "adiantar-fonte",
    apply: "build",
    transformIndexHtml: { order: "post", handler: (_, { bundle }) => linksDaFonte(Object.keys(bundle ?? {})) },
  };
}
