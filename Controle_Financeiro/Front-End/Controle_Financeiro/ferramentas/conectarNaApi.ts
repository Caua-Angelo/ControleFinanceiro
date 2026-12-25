import type { HtmlTagDescriptor, Plugin } from "vite";

/** Abre a conexão com a API enquanto o app ainda baixa, para a primeira consulta não esperar por ela. */
export function conexaoComApi(urlDaApi?: string): HtmlTagDescriptor[] {
  if (!urlDaApi || !URL.canParse(urlDaApi)) return [];
  return [{ tag: "link", attrs: { rel: "preconnect", href: new URL(urlDaApi).origin, crossorigin: true }, injectTo: "head" }];
}

export function conectarNaApi(): Plugin {
  let urlDaApi: string | undefined;

  return {
    name: "conectar-na-api",
    apply: "build",
    configResolved(config) {
      urlDaApi = config.env.VITE_API_URL;
    },
    transformIndexHtml: () => conexaoComApi(urlDaApi),
  };
}
