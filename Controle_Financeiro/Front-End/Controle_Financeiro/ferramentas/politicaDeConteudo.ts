import type { Plugin } from "vite";
import { hashDoScript, scriptDoTema } from "./temaNaPagina.ts";

/**
 * Política de conteúdo (CSP): de onde a página pode carregar coisas e para onde pode mandar dados.
 * O login fica salvo no navegador; sem ela, um script injetado poderia ler e enviar o token para fora.
 */
export function politicaDeConteudo(urlDaApi?: string): string {
  const daApi = urlDaApi && URL.canParse(urlDaApi) ? [new URL(urlDaApi).origin] : [];
  const conexoes = ["'self'", "https://api.github.com", ...daApi];

  return [
    "default-src 'self'",
    // O script do tema vai dentro da página; qualquer outro escrito nela continua bloqueado.
    `script-src 'self' ${hashDoScript(scriptDoTema())}`,
    // Os avisos e os gráficos aplicam estilos direto na página.
    "style-src 'self' 'unsafe-inline'",
    // Os logos das empresas da carteira vêm da API.
    `img-src ${["'self'", "data:", ...daApi].join(" ")}`,
    "font-src 'self'",
    `connect-src ${conexoes.join(" ")}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; ");
}

/** Coloca a política no index.html do build. Fica aqui, e não no vercel.json, porque o endereço da API vem de VITE_API_URL. */
export function metaPoliticaDeConteudo(): Plugin {
  let urlDaApi: string | undefined;

  return {
    name: "politica-de-conteudo",
    apply: "build",
    configResolved(config) {
      urlDaApi = config.env.VITE_API_URL;
    },
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content: politicaDeConteudo(urlDaApi) },
        injectTo: "head-prepend",
      },
    ],
  };
}
