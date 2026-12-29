import { useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { LugarNoCabecalho } from "../Utils/lugarNoCabecalho";

/**
 * Leva o conteúdo para dentro do cabeçalho do site. Fora do layout (nos testes de uma tela sozinha), ele fica onde foi escrito.
 * Enquanto o cabeçalho não montou, não mostra nada, para não aparecer primeiro na página e depois pular para cima.
 */
export function NoCabecalho({ children }: { children: ReactNode }) {
  const lugar = useContext(LugarNoCabecalho);
  if (!lugar) return <>{children}</>;
  return lugar.elemento ? createPortal(children, lugar.elemento) : null;
}
