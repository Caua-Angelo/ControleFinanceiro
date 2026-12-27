interface EtiquetaPrevistoProps {
  /** Data do lançamento, começando por "YYYY-MM-DD". */
  data: string;
  /** Hoje, "YYYY-MM-DD". */
  hoje: string;
  className?: string;
}

/** Marca o lançamento que ainda não aconteceu. No próprio dia já não aparece. */
export function EtiquetaPrevisto({ data, hoje, className = "" }: EtiquetaPrevistoProps) {
  if (data.slice(0, 10) <= hoje) return null;
  return <span className={`inline-block rounded-full bg-aviso-fundo px-2.5 py-0.5 text-xs font-semibold text-aviso ${className}`}>Previsto</span>;
}
