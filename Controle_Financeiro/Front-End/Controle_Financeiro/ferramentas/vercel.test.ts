import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

interface Regra {
  source: string;
  headers: { key: string; value: string }[];
}

const vercel = JSON.parse(readFileSync("vercel.json", "utf-8")) as {
  headers: Regra[];
  redirects?: unknown[];
  rewrites: { source: string; destination: string }[];
};
const casa = (source: string, caminho: string) => new RegExp(`^${source}$`).test(caminho);
const cache = (caminho: string) =>
  vercel.headers
    .filter((regra) => casa(regra.source, caminho))
    .flatMap((regra) => regra.headers)
    .find((cabecalho) => cabecalho.key === "Cache-Control")?.value;

it("guarda no navegador só os arquivos com hash no nome", () => {
  // Uma semana, e não um ano: a Vercel manda o mesmo cabeçalho no 404 de um arquivo antigo, que poderia voltar ao desfazer uma publicação.
  expect(cache("/assets/index-BVL9aX9n.js")).toBe("public, max-age=604800");
  // Estes mudam sem mudar de nome: continuam conferidos a cada visita.
  for (const caminho of ["/", "/login", "/index.html", "/favicon.svg", "/versao.json"]) expect(cache(caminho)).toBeUndefined();
});

it("um arquivo que não existe mais não devolve a página do site", () => {
  const abreAPagina = (caminho: string) => vercel.rewrites.some((regra) => casa(regra.source, caminho));

  expect(abreAPagina("/assets/index-antigo.js")).toBe(false);
  for (const caminho of ["/", "/login", "/perfil", "/imposto-de-renda", "/nao-existe"]) expect(abreAPagina(caminho)).toBe(true);
});

it("nenhum endereço leva a outro", () => {
  // Há redes que bloqueiam domínios novos, como o octapod.com.br. Nelas, o endereço antigo só serve se abrir o site direto.
  expect(vercel.redirects ?? []).toEqual([]);
});
