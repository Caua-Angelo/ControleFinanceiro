import { useRef } from "react";
import { createPortal } from "react-dom";
import { useDialogo } from "../Utils/useDialogo";

/** "Descartar o que você digitou?", aberta por cima da janela que ia fechar. O foco começa em "Continuar editando". */
export function PerguntaDescartar({ onContinuar, onDescartar }: { onContinuar: () => void; onDescartar: () => void }) {
  const continuar = useRef<HTMLButtonElement>(null);
  const { dialogo } = useDialogo({ onFechar: onContinuar, focoInicial: continuar });

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="titulo-descartar"
      aria-describedby="texto-descartar"
      className="fixed inset-0 z-1100 flex items-center justify-center bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <div className="w-full max-w-sm rounded-2xl bg-superficie p-6 text-sm text-texto shadow-xl">
        <h2 id="titulo-descartar" className="titulo-degrade text-xl font-bold tracking-tight">
          Descartar o que você digitou?
        </h2>
        <p id="texto-descartar" className="mt-3">
          O que você mudou nesta janela ainda não foi salvo.
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button ref={continuar} type="button" onClick={onContinuar} className="botao-contorno alvo-toque rounded-lg border border-borda px-4 py-2 font-semibold transition hover:bg-espuma">
            Continuar editando
          </button>
          <button type="button" onClick={onDescartar} className="botao-contorno alvo-toque rounded-lg border border-despesa px-4 py-2 font-semibold text-despesa transition hover:bg-despesa/10">
            Descartar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
