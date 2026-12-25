import type { Plugin } from "vite";

const TELA = "/src/Pages/index.tsx";

export interface Pedaco {
  fileName: string;
  facadeModuleId?: string | null;
  isEntry?: boolean;
  imports?: string[];
}

/** O arquivo do Resumo e os que ele usa, menos o que a página já baixa sozinha. */
export function arquivosDoResumo(pedacos: Record<string, Pedaco>): string[] {
  const resumo = Object.values(pedacos).find((pedaco) => pedaco.facadeModuleId?.replaceAll("\\", "/").endsWith(TELA));
  if (!resumo) throw new Error(`O build não gerou um arquivo para ${TELA}`);

  const arquivos = new Set<string>();
  const visitar = (nome: string) => {
    const pedaco = pedacos[nome];
    if (!pedaco || pedaco.isEntry || arquivos.has(nome)) return;
    arquivos.add(nome);
    pedaco.imports?.forEach(visitar);
  };
  visitar(resumo.fileName);
  return [...arquivos];
}

/** Baixa o Resumo junto com o primeiro arquivo. Sem isso, ele só começaria a baixar depois que o primeiro terminasse. */
export function adiantarResumo(): Plugin {
  return {
    name: "adiantar-resumo",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler: (_, { bundle }) =>
        arquivosDoResumo((bundle ?? {}) as Record<string, Pedaco>).map((arquivo) => ({
          tag: "link",
          attrs: { rel: "modulepreload", crossorigin: true, href: `/${arquivo}` },
          injectTo: "head" as const,
        })),
    },
  };
}
