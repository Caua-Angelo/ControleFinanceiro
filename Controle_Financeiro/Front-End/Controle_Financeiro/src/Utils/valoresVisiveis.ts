import { useCallback, useSyncExternalStore } from "react";

// Preferência de mostrar ou esconder os valores em dinheiro ("olhinho"), guardada no navegador.
// Fica num armazenamento simples, sem provider, para valer em qualquer tela e em qualquer teste.

export const CHAVE_VALORES_VISIVEIS = "valores-visiveis";

const ouvintes = new Set<() => void>();

/** Lê a preferência: só "0" esconde; ausente, desconhecido ou sem localStorage, os valores aparecem. */
export function lerValoresVisiveis(): boolean {
  try {
    return localStorage.getItem(CHAVE_VALORES_VISIVEIS) !== "0";
  } catch {
    return true;
  }
}

export function definirValoresVisiveis(visiveis: boolean) {
  try {
    localStorage.setItem(CHAVE_VALORES_VISIVEIS, visiveis ? "1" : "0");
  } catch {
    // Sem localStorage a escolha não é guardada, mas o aviso aos componentes continua.
  }
  ouvintes.forEach((ouvinte) => ouvinte());
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  const aoMudarEmOutraAba = (evento: StorageEvent) => {
    if (evento.key === CHAVE_VALORES_VISIVEIS) ouvinte();
  };
  window.addEventListener("storage", aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener("storage", aoMudarEmOutraAba);
  };
}

/** Estado do olhinho para os componentes: `oculto` é atalho para `!visiveis`. */
export function useValoresVisiveis() {
  const visiveis = useSyncExternalStore(assinar, lerValoresVisiveis, () => true);
  const alternar = useCallback(() => definirValoresVisiveis(!lerValoresVisiveis()), []);
  return { visiveis, oculto: !visiveis, alternar };
}
