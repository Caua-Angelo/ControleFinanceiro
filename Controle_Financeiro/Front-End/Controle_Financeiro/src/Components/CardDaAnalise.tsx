import type { ReactNode } from "react";

import { Entrada } from "./Entrada";

/** Bloco das abas Análise e Investimentos. */
export function CardDaAnalise({ titulo, legenda, children }: { titulo: string; legenda?: string; children: ReactNode }) {
  return (
    <Entrada>
      <section className="h-full">
        <h2 className="text-texto text-lg font-bold">{titulo}</h2>
        {legenda && <p className="text-sm text-texto-suave">{legenda}</p>}
        {children}
      </section>
    </Entrada>
  );
}

export const Vazio = ({ children }: { children: ReactNode }) => <p className="pt-3 text-sm text-texto-suave">{children}</p>;
