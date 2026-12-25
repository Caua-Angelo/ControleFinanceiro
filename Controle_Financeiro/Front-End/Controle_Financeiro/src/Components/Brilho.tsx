import type { ReactNode } from "react";

import { animacoesLigadas } from "../Utils/animacoes";
import GlareHover from "./reactBits/GlareHover";

/** Reflexo que passa pela imagem do cartão quando ela aparece e quando o mouse entra. */
export function Brilho({ children }: { children: ReactNode }) {
  if (!animacoesLigadas()) return children;
  return (
    <GlareHover intro borderRadius="8px" glareOpacity={0.75} glareSize={45} transitionDuration={900} className="shrink-0">
      {children}
    </GlareHover>
  );
}
