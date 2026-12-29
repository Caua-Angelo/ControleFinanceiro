import { createContext } from "react";

/** Espaço do cabeçalho (layout.tsx) que uma tela pode ocupar. `elemento` é nulo enquanto o cabeçalho não montou. */
export interface Lugar {
  elemento: HTMLElement | null;
}

export const LugarNoCabecalho = createContext<Lugar | undefined>(undefined);
