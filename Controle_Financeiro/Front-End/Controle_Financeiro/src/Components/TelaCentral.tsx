import type { ReactNode } from "react";

import { Entrada } from "./Entrada";
import { FundoAurora } from "./FundoAurora";
import { Tentaculos } from "./Tentaculos";

interface TelaCentralProps {
  children: ReactNode;
  /** De que lado os tentáculos sobem no computador. O conteúdo vai para o outro lado. Sem isso, a tela fica centralizada. */
  tentaculos?: "esquerda" | "direita";
  /** Para páginas de texto, que não cabem na largura de um formulário. */
  larga?: boolean;
  /** Texto acima dos tentáculos, só no computador. */
  apresentacao?: ReactNode;
}

const POSICAO = { esquerda: "lg:justify-end lg:gap-12 lg:px-[7vw]", direita: "lg:justify-start lg:px-[11vw]" };

/** Fundo e posição das telas sem menu, como o login. */
export function TelaCentral({ children, tentaculos, larga = false, apresentacao }: TelaCentralProps) {
  return (
    <main className={`relative isolate flex min-h-screen items-center justify-center bg-oceano px-4 py-8 ${tentaculos ? POSICAO[tentaculos] : ""}`}>
      <FundoAurora />
      {tentaculos && <Tentaculos lado={tentaculos} />}
      {apresentacao && <Entrada className="hidden flex-1 pb-[38vh] lg:block">{apresentacao}</Entrada>}
      <Entrada className={`w-full ${larga ? "max-w-3xl" : "max-w-md"}`}>{children}</Entrada>
    </main>
  );
}
