import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ModalEvolucaoProps {
  onFechar: () => void;
  children: ReactNode;
}

/**
 * Modal do gráfico de evolução expandido: fecha pelo X, por Esc e por clique fora; o foco fica preso nele e volta
 * para quem o abriu ao fechar. No celular ocupa a tela toda.
 */
export function ModalEvolucao({ onFechar, children }: ModalEvolucaoProps) {
  const painelRef = useRef<HTMLDivElement>(null);
  const fecharRef = useRef<HTMLButtonElement>(null);
  const onFecharRef = useRef(onFechar);

  useEffect(() => {
    onFecharRef.current = onFechar;
  }, [onFechar]);

  useEffect(() => {
    const quemAbriu = document.activeElement as HTMLElement | null;
    fecharRef.current?.focus();
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const aoTeclar = (evento: KeyboardEvent) => {
      const painel = painelRef.current;
      if (!painel) return;

      if (evento.key === "Escape") {
        // Com um diálogo aberto dentro do modal (a caixinha do mês ou o seletor de mês do De/Até), o Esc fecha só ele:
        // cada um escuta o próprio Esc.
        if (painel.querySelector('[role="dialog"]')) return;
        onFecharRef.current();
        return;
      }

      if (evento.key === "Tab") {
        const focaveis = Array.from(painel.querySelectorAll<HTMLElement>(FOCAVEIS));
        if (focaveis.length === 0) return;
        const primeiro = focaveis[0];
        const ultimo = focaveis[focaveis.length - 1];
        const ativo = document.activeElement;
        if (evento.shiftKey && (ativo === primeiro || !painel.contains(ativo))) {
          evento.preventDefault();
          ultimo.focus();
        } else if (!evento.shiftKey && (ativo === ultimo || !painel.contains(ativo))) {
          evento.preventDefault();
          primeiro.focus();
        }
      }
    };

    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflowAnterior;
      quemAbriu?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      data-testid="fundo-modal-evolucao"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) onFechar();
      }}
      className="fixed inset-0 z-1000 flex items-start justify-center overflow-y-auto bg-abismo/55 backdrop-blur-sm sm:p-6"
    >
      <div
        ref={painelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Evolução financeira"
        data-testid="modal-evolucao"
        className="relative min-h-full w-full bg-espuma sm:my-auto sm:min-h-0 sm:max-w-5xl sm:rounded-2xl sm:bg-transparent"
      >
        <div className="flex justify-end px-3 pt-3 sm:px-0 sm:pt-0 sm:pb-2">
          <button
            ref={fecharRef}
            type="button"
            aria-label="Fechar gráfico expandido"
            onClick={onFechar}
            className="alvo-toque flex h-9 w-9 items-center justify-center rounded-full bg-white text-abismo shadow-md transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="p-3 pt-2 sm:p-0">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
