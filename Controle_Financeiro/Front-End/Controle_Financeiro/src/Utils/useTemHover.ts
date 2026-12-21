import { useTelaPequena } from "./useTelaPequena";

/** Consulta de mídia de quem tem mouse (computador): passar o mouse por cima funciona. */
export const CONSULTA_HOVER = "(hover: hover) and (pointer: fine)";

/** true quando o aparelho tem mouse; no celular (só toque) é false. Acompanha a mudança da mídia. */
export function useTemHover() {
  return useTelaPequena(CONSULTA_HOVER);
}
