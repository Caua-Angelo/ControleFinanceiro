import { useState, type ReactNode } from "react";

const GROSSURA = 15;
/** Espaço entre as fatias, em % da volta. */
const FOLGA = 0.5;

interface RoscaProps {
  fatias: Array<{ valor: number; cor: string }>;
  /** Uma cor só, para não revelar as proporções. */
  oculto: boolean;
  className?: string;
  /** Conteúdo do centro. Recebe a posição da fatia sob o mouse ou o dedo, ou nulo quando não há nenhuma. */
  children?: (apontada: number | null) => ReactNode;
}

/** Gráfico de rosca. É só desenho: a lista ao lado diz os mesmos dados em texto. */
export function Rosca({ fatias, oculto, className = "", children }: RoscaProps) {
  const [apontada, setApontada] = useState<number | null>(null);
  const total = fatias.reduce((soma, fatia) => soma + fatia.valor, 0);
  const umaCorSo = oculto || total <= 0;
  // Ao esconder os valores ou trocar o período, a fatia que estava apontada pode não existir mais.
  const ativa = !umaCorSo && apontada !== null && apontada < fatias.length ? apontada : null;
  const partes = fatias.map((fatia, i) => ({
    cor: fatia.cor,
    inicio: (fatias.slice(0, i).reduce((soma, anterior) => soma + anterior.valor, 0) / total) * 100,
    tamanho: (fatia.valor / total) * 100,
  }));
  const circulo = { cx: 50, cy: 50, r: 50 - GROSSURA / 2, fill: "none", strokeWidth: GROSSURA };

  // No toque, o ponteiro sai assim que o dedo levanta: a fatia tocada continua no centro.
  return (
    <div className={`relative shrink-0 ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 100 100" className="h-full w-full -rotate-90" onPointerLeave={(evento) => evento.pointerType !== "touch" && setApontada(null)}>
        {umaCorSo ? (
          <circle {...circulo} className="stroke-borda" />
        ) : (
          partes.map((parte, i) => (
            <circle
              key={i}
              {...circulo}
              data-testid="fatia"
              pathLength={100}
              strokeDasharray={partes.length === 1 ? undefined : `${Math.max(FOLGA, parte.tamanho - FOLGA)} 100`}
              strokeDashoffset={-parte.inicio}
              onPointerEnter={() => setApontada(i)}
              className={`transition-opacity ${parte.cor} ${ativa === null || ativa === i ? "" : "opacity-40"}`}
            />
          ))
        )}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">{children?.(ativa)}</div>
    </div>
  );
}
