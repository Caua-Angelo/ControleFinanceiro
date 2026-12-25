import type { ReactNode } from "react";

import { Entrada } from "./Entrada";
import { FundoAurora } from "./FundoAurora";

/** Fundo e posição das telas de um card só, como o login. */
export function TelaCentral({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-screen items-center justify-center bg-oceano px-4 py-8">
      <FundoAurora />
      <Entrada className="w-full max-w-md">{children}</Entrada>
    </div>
  );
}
