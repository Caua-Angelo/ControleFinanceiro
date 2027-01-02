import type { ReactNode } from "react";

import { RegiaoEscura } from "../theme/RegiaoEscura";

/** Linha do mês e dos filtros, que continua a faixa azul do topo. Ao rolar, ela para abaixo do cabeçalho, quando ele também está preso. */
export function FaixaDoMes({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    // O azul fica fora da região escura, para ter a cor do cabeçalho nos dois modos.
    <div data-testid="faixa-do-mes" className="faixa-larga sticky top-0 z-30 -mt-4 mb-6 bg-abismo py-2.5 md:-mt-6 xl:top-17">
      <RegiaoEscura className={`text-texto [&_button]:border-transparent ${className}`}>{children}</RegiaoEscura>
    </div>
  );
}
