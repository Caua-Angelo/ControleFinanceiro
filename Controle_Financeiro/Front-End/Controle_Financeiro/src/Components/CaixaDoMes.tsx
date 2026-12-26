import { useEffect, useRef } from "react";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { DadosDoMes } from "./CustomTooltip";

interface CaixaDoMesProps {
  /** Mês no formato YYYY-MM. */
  chave: string;
  receita: number;
  despesa: number;
  investimento: number;
  percentualGasto: number | null;
  onFechar: () => void;
  /** Posição dentro do contêiner `relative` que a recebe. */
  className?: string;
}

/**
 * Caixinha com os dados de um mês clicado num gráfico: Receitas, Despesas, Investimentos e % da receita gasto.
 * Fecha pelo X (que recebe o foco ao abrir), com Esc ou clicando fora dela.
 */
export function CaixaDoMes({ chave, receita, despesa, investimento, percentualGasto, onFechar, className = "" }: CaixaDoMesProps) {
  const caixaRef = useRef<HTMLDivElement>(null);
  const fecharRef = useRef<HTMLButtonElement>(null);
  // Guarda a função de fechar mais recente sem reinstalar os ouvintes a cada render.
  const onFecharRef = useRef(onFechar);
  useEffect(() => {
    onFecharRef.current = onFechar;
  }, [onFechar]);
  const idTitulo = `titulo-caixa-${chave}`;

  useEffect(() => {
    fecharRef.current?.focus({ preventScroll: true });

    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") onFecharRef.current();
    };
    const aoClicarFora = (evento: PointerEvent) => {
      if (caixaRef.current && !caixaRef.current.contains(evento.target as Node)) onFecharRef.current();
    };
    document.addEventListener("keydown", aoTeclar);
    document.addEventListener("pointerdown", aoClicarFora);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.removeEventListener("pointerdown", aoClicarFora);
    };
  }, [chave]);

  return (
    <div
      ref={caixaRef}
      role="dialog"
      aria-labelledby={idTitulo}
      data-testid="caixa-mes"
      className={`absolute z-10 rounded-xl border border-borda bg-superficie px-4 py-3 shadow-lg shadow-abismo/25 ${className}`}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <p id={idTitulo} className="text-sm font-bold text-texto first-letter:uppercase">
          {dayjs(`${chave}-01`).locale("pt-br").format("MMMM [de] YYYY")}
        </p>
        <button
          ref={fecharRef}
          type="button"
          aria-label="Fechar"
          onClick={onFechar}
          className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <DadosDoMes receita={receita} despesa={despesa} investimento={investimento} percentualGasto={percentualGasto} />
    </div>
  );
}
