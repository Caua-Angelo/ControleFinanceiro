import { useMemo } from "react";

import { useCores } from "../theme/useCores";
import { animacoesLigadas } from "../Utils/animacoes";

import Aurora from "./reactBits/Aurora";

/** Luzes que se movem devagar atrás do conteúdo. O elemento de fora precisa de `relative isolate` e de uma cor de fundo. */
export function FundoAurora() {
  const { cores } = useCores();
  const luzes = useMemo(() => [cores.investimento, cores.tinta, cores.oceano], [cores]);

  return (
    <div data-testid="fundo-aurora" aria-hidden="true" className="aurora-suave pointer-events-none fixed inset-0 -z-10 print:hidden">
      {/* É um degradê suave: desenhar em meia resolução dá o mesmo resultado e poupa a bateria do celular. */}
      <Aurora colorStops={luzes} height={0.6} speed={0.6} dpr={0.5} mouseInteraction={false} paused={!animacoesLigadas()} />
    </div>
  );
}
