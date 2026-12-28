import { useRef } from "react";
import { useDialogo } from "./useDialogo";

/**
 * Modal de painel (gráficos grandes): o mesmo comportamento de toda janela, com o foco começando no botão de fechar
 * e o fundo clicável em volta do painel.
 */
export function usePainelModal(onFechar: () => void) {
  const fecharRef = useRef<HTMLButtonElement>(null);
  const { dialogo: painelRef } = useDialogo({ onFechar, focoInicial: fecharRef, fundoEmVolta: true });
  return { painelRef, fecharRef };
}
