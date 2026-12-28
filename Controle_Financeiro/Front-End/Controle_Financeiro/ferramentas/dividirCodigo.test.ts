import { gzipSync } from "node:zlib";
import { build, type Plugin } from "vite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { usadoNoResumo } from "./dividirCodigo";

describe("usadoNoResumo", () => {
  const importadores: Record<string, string[]> = {
    "calendario.tsx": ["C:\\site\\src\\Pages\\index.tsx"],
    "datas.ts": ["calendario.tsx", "datas.ts"],
    "perfil.ts": ["/site/src/Pages/Perfil.tsx"],
  };
  const quemImporta = (id: string) => importadores[id] ?? [];

  it("acha o que a tela usa direto ou por outro arquivo, mesmo com importação em círculo", () => {
    expect(usadoNoResumo("calendario.tsx", quemImporta)).toBe(true);
    expect(usadoNoResumo("datas.ts", quemImporta)).toBe(true);
  });

  it("deixa de fora o que só outras telas usam", () => {
    expect(usadoNoResumo("perfil.ts", quemImporta)).toBe(false);
  });
});

describe("site montado", () => {
  interface Arquivo {
    nome: string;
    /** Tamanho que passa pela internet, em KB. */
    tamanho: number;
  }

  /** Os arquivos que a página baixa antes de aparecer. */
  async function abertura(plugins: Plugin[] = []): Promise<Arquivo[]> {
    const resultado = await build({ logLevel: "silent", build: { write: false }, plugins });
    const saida = (Array.isArray(resultado) ? resultado : [resultado]).flatMap((r) => ("output" in r ? r.output : []));
    const conteudo = new Map(saida.map((arquivo) => [arquivo.fileName, arquivo.type === "chunk" ? arquivo.code : arquivo.source]));
    const nomes = new Set([...String(conteudo.get("index.html")).matchAll(/(?:src|href)="\/(assets\/[^"]+)"/g)].map(([, nome]) => nome));
    return [...nomes].map((nome) => ({ nome, tamanho: gzipSync(conteudo.get(nome)!).length / 1024 }));
  }

  const publicarMudanca: Plugin = {
    name: "publicar-mudanca",
    transform: (codigo, id) => (id.endsWith("/src/app.tsx") ? `${codigo}\nconsole.log("versão nova");` : null),
  };

  let antes: Arquivo[];
  let depois: Arquivo[];

  beforeAll(async () => {
    // Com "test", o React iria na versão de desenvolvimento, que é bem maior.
    vi.stubEnv("NODE_ENV", "production");
    antes = await abertura();
    depois = await abertura([publicarMudanca]);
  }, 60_000);

  afterAll(() => {
    vi.unstubAllEnvs();
  });

  const nomeDe = (arquivos: Arquivo[], inicio: string) => arquivos.find(({ nome }) => nome.startsWith(`assets/${inicio}-`) && nome.endsWith(".js"))?.nome;

  it("uma publicação que só muda o código do site mantém o arquivo das bibliotecas", () => {
    expect(nomeDe(antes, "bibliotecas")).toBeDefined();
    expect(nomeDe(depois, "bibliotecas")).toBe(nomeDe(antes, "bibliotecas"));
    expect(nomeDe(depois, "index")).not.toBe(nomeDe(antes, "index"));
  });

  it("a abertura baixa no máximo 235 KB, em poucos arquivos", () => {
    expect(antes.reduce((total, { tamanho }) => total + tamanho, 0)).toBeLessThan(235);
    expect(antes.length).toBeLessThanOrEqual(8);
  });
});
