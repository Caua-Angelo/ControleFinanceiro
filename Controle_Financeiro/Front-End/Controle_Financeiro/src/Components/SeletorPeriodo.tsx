import { useEffect, useId, useRef, useState } from "react";

import { nomeDoPeriodo } from "../Utils/periodoEvolucao";
import { CamposDoPeriodo, type CamposDoPeriodoProps } from "./PeriodoEvolucao";

export type PeriodoEscolhivel = Omit<CamposDoPeriodoProps, "empilhado">;

interface SeletorPeriodoProps extends PeriodoEscolhivel {
  /** Nome para leitores de tela, como "Período da análise". */
  rotulo: string;
  /** Lado do botão em que o painel encosta. "barra": esquerda até a barra de abas ficar numa linha só, e depois direita. */
  painel?: "direita" | "barra";
  /** Botão menor, para dentro de um card. */
  pequeno?: boolean;
}

/** Botão com o período atual, que abre um painel para escolher outro. */
export function SeletorPeriodo({ rotulo, painel = "direita", pequeno = false, ...campos }: SeletorPeriodoProps) {
  const [aberto, setAberto] = useState(false);
  const caixaRef = useRef<HTMLDivElement>(null);
  const painelRef = useRef<HTMLDivElement>(null);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const painelId = useId();

  useEffect(() => {
    if (!aberto) return;
    function aoClicarFora(evento: MouseEvent) {
      if (!caixaRef.current?.contains(evento.target as Node)) setAberto(false);
    }
    function aoTeclar(evento: KeyboardEvent) {
      // Com a lista de meses do De ou do Até aberta, o Esc fecha só ela.
      if (evento.key !== "Escape" || painelRef.current?.querySelector('[role="dialog"]')) return;
      setAberto(false);
      botaoRef.current?.focus();
    }
    document.addEventListener("mousedown", aoClicarFora);
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [aberto]);

  const nome = nomeDoPeriodo(campos.periodo);
  return (
    <div ref={caixaRef} className="relative">
      <button
        ref={botaoRef}
        type="button"
        aria-label={`${rotulo}: ${nome}`}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        aria-controls={aberto ? painelId : undefined}
        onClick={() => setAberto((atual) => !atual)}
        className={`botao-contorno alvo-toque flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-transparent bg-espuma font-medium text-texto transition focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30 ${pequeno ? "px-2 py-1 text-xs" : "px-3 py-2 text-sm"}`}
      >
        {nome}
        <span aria-hidden="true" className="text-xs text-texto-suave">
          ▾
        </span>
      </button>
      {aberto && (
        <div
          ref={painelRef}
          id={painelId}
          role="dialog"
          aria-label={rotulo}
          className={`absolute top-full z-30 mt-1 w-68 rounded-xl border border-borda bg-superficie p-3 shadow-lg ${painel === "barra" ? "left-0 xl:right-0 xl:left-auto" : "right-0"}`}
        >
          <CamposDoPeriodo {...campos} empilhado />
        </div>
      )}
    </div>
  );
}
