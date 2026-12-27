import { useState } from "react";

export const ORDENS = [
  { id: "recentes", rotulo: "Mais recentes" },
  { id: "antigas", rotulo: "Mais antigas" },
  { id: "maior", rotulo: "Maior valor" },
  { id: "menor", rotulo: "Menor valor" },
] as const;

export type OrdemDaLista = (typeof ORDENS)[number]["id"];

export const TAMANHOS_DA_PAGINA = [10, 25, 50];

interface Preferencias {
  ordem: OrdemDaLista;
  porPagina: number;
}

const PREFERENCIAS: { [P in keyof Preferencias]: { chave: string; padrao: Preferencias[P]; ler: (guardado: string | null) => Preferencias[P] | undefined } } = {
  ordem: { chave: "transacoes-ordem", padrao: "recentes", ler: (guardado) => ORDENS.find((ordem) => ordem.id === guardado)?.id },
  porPagina: { chave: "transacoes-por-pagina", padrao: 10, ler: (guardado) => TAMANHOS_DA_PAGINA.find((tamanho) => String(tamanho) === guardado) },
};

/** Ordem ou quantidade por página da aba Transações, guardada no navegador. */
export function usePreferenciaDaLista<P extends keyof Preferencias>(qual: P) {
  const { chave, padrao, ler } = PREFERENCIAS[qual];
  const [valor, setValor] = useState<Preferencias[P]>(() => {
    try {
      return ler(localStorage.getItem(chave)) ?? padrao;
    } catch {
      return padrao;
    }
  });

  function trocar(novo: Preferencias[P]) {
    setValor(novo);
    try {
      localStorage.setItem(chave, String(novo));
    } catch {
      // Sem localStorage, a escolha vale até sair da aba.
    }
  }

  return [valor, trocar] as const;
}

/** Cópia da lista em ordem. No empate, fica a ordem em que os itens vieram. */
export function ordenarLancamentos<T>(itens: T[], ordem: OrdemDaLista, ler: (item: T) => { data: string; valor: number }): T[] {
  // As datas da API são "YYYY-MM-DD...", então a ordem do texto é a das datas.
  const comparar: Record<OrdemDaLista, (a: T, b: T) => number> = {
    recentes: (a, b) => ler(b).data.localeCompare(ler(a).data),
    antigas: (a, b) => ler(a).data.localeCompare(ler(b).data),
    maior: (a, b) => ler(b).valor - ler(a).valor,
    menor: (a, b) => ler(a).valor - ler(b).valor,
  };
  return [...itens].sort(comparar[ordem]);
}
