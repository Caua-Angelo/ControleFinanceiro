import type { ReactNode } from "react";
import { createPortal } from "react-dom";

import { usePainelModal } from "../Utils/usePainelModal";
import { FUNDO_DA_JANELA, BotaoFechar } from "./Janela";

interface ModalEvolucaoProps {
  onFechar: () => void;
  children: ReactNode;
}

/**
 * Modal do gráfico de evolução expandido: fecha pelo X, por Esc e por clique fora; o foco fica preso nele e volta
 * para quem o abriu ao fechar. No celular ocupa a tela toda.
 */
export function ModalEvolucao({ onFechar, children }: ModalEvolucaoProps) {
  const { painelRef, fecharRef } = usePainelModal(onFechar);

  return createPortal(
    <div
      data-testid="fundo-modal-evolucao"
      className={`${FUNDO_DA_JANELA} items-start sm:p-5`}
    >
      <div
        ref={painelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Evolução financeira"
        data-testid="modal-evolucao"
        className="relative min-h-full w-full bg-superficie p-5 shadow-2xl sm:my-auto sm:min-h-0 sm:max-w-5xl sm:rounded-2xl sm:p-7"
      >
        <BotaoFechar botaoRef={fecharRef} rotulo="Fechar gráfico expandido" onFechar={onFechar} />
        {children}
      </div>
    </div>,
    document.body,
  );
}
