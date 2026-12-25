import { cores } from "../theme/cores";
import { animacoesLigadas } from "../Utils/animacoes";

import Aurora from "./reactBits/Aurora";

const CORES = [cores.investimento, cores.tinta, cores.oceano];

/** Luzes que se movem devagar atrás do conteúdo. O elemento de fora precisa de `relative isolate` e de uma cor de fundo. */
export function FundoAurora() {
  return (
    <div data-testid="fundo-aurora" aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 print:hidden">
      {/* É um degradê suave: desenhar em meia resolução dá o mesmo resultado e poupa a bateria do celular. */}
      <Aurora colorStops={CORES} height={0.6} speed={0.6} dpr={0.5} mouseInteraction={false} paused={!animacoesLigadas()} />
    </div>
  );
}
