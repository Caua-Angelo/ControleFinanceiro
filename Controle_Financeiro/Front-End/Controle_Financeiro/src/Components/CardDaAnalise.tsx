import type { ReactNode } from "react";

import { Entrada } from "./Entrada";

/** Card claro das abas Análise e Investimentos. */
export function CardDaAnalise({ titulo, legenda, children }: { titulo: string; legenda?: string; children: ReactNode }) {
  return (
    <Entrada>
      <section className="h-full rounded-2xl border border-borda bg-superficie p-5 shadow-lg shadow-abismo/25 sm:p-6">
        <h2 className="titulo-degrade text-lg font-bold">{titulo}</h2>
        {legenda && <p className="text-sm text-texto-suave">{legenda}</p>}
        {children}
      </section>
    </Entrada>
  );
}

export const Vazio = ({ children }: { children: ReactNode }) => <p className="pt-3 text-sm text-texto-suave">{children}</p>;
