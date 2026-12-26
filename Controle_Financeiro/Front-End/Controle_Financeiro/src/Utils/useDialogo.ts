import { useEffect, useRef } from "react";

interface OpcoesDoDialogo {
  onFechar: () => void;
  /** Enquanto algo está sendo salvo, o Esc não fecha. */
  ocupado?: boolean;
  /** Para o diálogo que continua montado quando está fechado. */
  aberto?: boolean;
}

/** Leva o foco para o diálogo quando ele abre e o fecha com Esc. Devolve a ref do elemento com role="dialog". */
export function useDialogo({ onFechar, ocupado = false, aberto = true }: OpcoesDoDialogo) {
  const dialogo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (aberto) dialogo.current?.focus();
  }, [aberto]);

  useEffect(() => {
    if (!aberto || ocupado) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") onFechar();
    };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [aberto, ocupado, onFechar]);

  return dialogo;
}
