import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useDialogo } from "../Utils/useDialogo";

interface ModalExcluirProps {
  /** A pergunta, com o nome do item. */
  titulo: string;
  /** O que será apagado. */
  children: ReactNode;
  onFechar: () => void;
  /** Chamado depois de a janela pedir para fechar. */
  onConfirmar: () => void;
}

/** Confirmação antes de excluir cartão, compra parcelada, meta ou recorrência. Abre com o foco em "Cancelar". */
export function ModalExcluir({ titulo, children, onFechar, onConfirmar }: ModalExcluirProps) {
  const { dialogo } = useDialogo({ onFechar });
  const cancelar = useRef<HTMLButtonElement>(null);

  // Vem depois do useDialogo, que põe o foco na janela.
  useEffect(() => cancelar.current?.focus(), []);

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-excluir"
      aria-describedby="texto-excluir"
      className="fixed inset-0 z-1010 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <div className="w-full max-w-md rounded-2xl bg-superficie p-6 text-sm text-texto shadow-xl">
        <h2 id="titulo-excluir" className="titulo-degrade text-xl font-bold tracking-tight wrap-anywhere">
          {titulo}
        </h2>
        <p id="texto-excluir" className="mt-3">
          {children}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button ref={cancelar} type="button" onClick={onFechar} className="botao-contorno alvo-toque rounded-lg border border-borda px-4 py-2 font-semibold transition hover:bg-espuma">
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onFechar();
              onConfirmar();
            }}
            className="botao-contorno alvo-toque rounded-lg border border-despesa px-4 py-2 font-semibold text-despesa transition hover:bg-despesa/10"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
