import type { Rolldown } from "vite";

const TELA = "/src/Pages/index.tsx";
const ehATela = (id: string) => id.replaceAll("\\", "/").endsWith(TELA);

/** Se a tela do Resumo usa este arquivo, direto ou por outro, sem contar o que ela só baixa depois. */
export function usadoNoResumo(id: string, quemImporta: (id: string) => readonly string[], vistos = new Set<string>()): boolean {
  if (vistos.has(id)) return false;
  vistos.add(id);
  return quemImporta(id).some((arquivo) => ehATela(arquivo) || usadoNoResumo(arquivo, quemImporta, vistos));
}

/**
 * Como o build divide o código da abertura.
 * As bibliotecas quase nunca mudam: num arquivo só delas, o navegador não as baixa de novo a cada publicação.
 * O resto vai em dois arquivos, porque muitos arquivos pequenos demoram mais que um grande.
 */
export const dividirCodigo: Rolldown.OutputOptions["codeSplitting"] = {
  groups: [
    { name: "bibliotecas", tags: ["$initial"], test: /node_modules/, priority: 3 },
    { name: "app", tags: ["$initial"], priority: 2 },
    {
      debugName: "resumo",
      // A própria tela fica fora do grupo: adiantarResumo.ts a procura pelo nome.
      name: (id, contexto) => (!ehATela(id) && usadoNoResumo(id, (arquivo) => contexto.getModuleInfo(arquivo)?.importers ?? []) ? "resumo" : null),
      priority: 1,
    },
  ],
};
