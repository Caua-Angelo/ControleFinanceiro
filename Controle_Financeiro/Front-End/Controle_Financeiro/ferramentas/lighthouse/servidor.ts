import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, join, normalize } from "node:path";
import { gzipSync } from "node:zlib";
import { TOKEN_FICTICIO } from "./apiFicticia.ts";

const TIPOS: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
};

const LOGIN_FICTICIO = "/login-ficticio.js";
/** Telas de quem ainda não entrou. */
const SEM_LOGIN = ["/login", "/conheca", "/contato"];
const PAGINA = "/index.html";

export interface Resposta {
  status: number;
  tipo: string;
  corpo: Buffer | string;
}

/** Serve a pasta do build como a Vercel (endereço sem arquivo abre a página, menos em /assets) e, em /api, os dados fictícios. */
export function responder(pasta: string, dados: Record<string, unknown>, metodo: string, caminho: string): Resposta {
  if (caminho.startsWith("/api/")) {
    const rota = caminho.slice("/api".length);
    if (metodo !== "GET" || !Object.hasOwn(dados, rota)) return { status: 404, tipo: TIPOS[".json"], corpo: "{}" };
    return { status: 200, tipo: TIPOS[".json"], corpo: JSON.stringify(dados[rota]) };
  }

  // O Lighthouse limpa o navegador antes de cada medida; por isso o login entra pela própria página.
  if (caminho === LOGIN_FICTICIO) {
    const codigo = `if (!${JSON.stringify(SEM_LOGIN)}.includes(location.pathname)) localStorage.setItem("token", ${JSON.stringify(TOKEN_FICTICIO)});`;
    return { status: 200, tipo: TIPOS[".js"], corpo: codigo };
  }

  const pedido = join(pasta, normalize(caminho));
  const existe = pedido.startsWith(pasta) && existsSync(pedido) && statSync(pedido).isFile();
  if (!existe && caminho.startsWith("/assets/")) return { status: 404, tipo: TIPOS[".txt"], corpo: "" };

  const arquivo = existe ? pedido : join(pasta, PAGINA);
  const corpo = readFileSync(arquivo);
  return {
    status: 200,
    tipo: TIPOS[extname(arquivo)] ?? "application/octet-stream",
    corpo: arquivo.endsWith(".html") ? corpo.toString().replace("</title>", `</title><script src="${LOGIN_FICTICIO}"></script>`) : corpo,
  };
}

export function abrirServidor(pasta: string, dados: Record<string, unknown>, porta: number): Promise<Server> {
  const servidor = createServer((pedido, resposta) => {
    const { pathname } = new URL(pedido.url ?? "/", "http://localhost");
    const { status, tipo, corpo } = responder(pasta, dados, pedido.method ?? "GET", decodeURIComponent(pathname));
    const comprimir = /text|javascript|json|svg/.test(tipo) && String(pedido.headers["accept-encoding"]).includes("gzip");
    resposta.writeHead(status, { "Content-Type": tipo, ...(comprimir && { "Content-Encoding": "gzip" }) });
    resposta.end(comprimir ? gzipSync(corpo) : corpo);
  });

  return new Promise((resolve, reject) => {
    servidor.once("error", reject);
    servidor.listen(porta, "127.0.0.1", () => resolve(servidor));
  });
}
