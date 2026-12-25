import { useEffect, useRef } from "react";

const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Comportamento de um modal enquanto ele está montado: o foco vai para o botão de fechar, fica preso no painel e volta
 * para quem abriu; Esc fecha; a página atrás não rola.
 */
export function usePainelModal(onFechar: () => void) {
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

  return { painelRef, fecharRef };
}
