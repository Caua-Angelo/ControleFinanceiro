import { useSyncExternalStore } from "react";

const ID_SLOT_CABECALHO_RESUMO = "cabecalho-resumo-slot";

function lerSlot(): HTMLElement | null {
  return typeof document === "undefined" ? null : document.getElementById(ID_SLOT_CABECALHO_RESUMO);
}

function observarSlot(notificar: () => void) {
  if (typeof document === "undefined") return () => {};

  if (lerSlot()) {
    notificar();
    return () => {};
  }

  const observador = new MutationObserver(() => {
    if (!lerSlot()) return;
    notificar();
    observador.disconnect();
  });
  observador.observe(document.documentElement, { childList: true, subtree: true });
  return () => observador.disconnect();
}

/** Acompanha o ponto de montagem do cabeçalho criado pelo layout pai. */
export function useSlotCabecalhoResumo() {
  return useSyncExternalStore(observarSlot, lerSlot, () => null);
}
