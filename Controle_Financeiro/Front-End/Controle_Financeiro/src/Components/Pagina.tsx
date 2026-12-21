import type { ReactNode } from "react";

// Largura e respiro iguais em todas as telas logadas (máximo de 1600px).
export function Pagina({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-400 space-y-4 px-0 pb-6 lg:px-2 ${className}`}>{children}</div>;
}
