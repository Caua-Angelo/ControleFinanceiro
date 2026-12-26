import { useCores } from "../theme/useCores";
import { formatarEixoMoeda } from "../Utils/eixoMoeda";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

interface TickEixoMoedaProps {
  x?: number | string;
  y?: number | string;
  payload?: { value?: number | string };
}

/**
 * Rótulo do eixo de valores dos gráficos ("R$ 8 mil") numa linha só.
 * O texto padrão do Recharts quebrava em "R$ 8 / mil" no celular quando media a fonte maior que o eixo.
 */
export function TickEixoMoeda({ x = 0, y = 0, payload }: TickEixoMoedaProps) {
  const { oculto } = useValoresVisiveis();
  const { cores } = useCores();
  return (
    <text x={x} y={y} dy={4} textAnchor="end" fill={cores["texto-suave"]} fontSize={11} className="recharts-cartesian-axis-tick-value">
      {formatarEixoMoeda(Number(payload?.value ?? 0), { oculto })}
    </text>
  );
}
