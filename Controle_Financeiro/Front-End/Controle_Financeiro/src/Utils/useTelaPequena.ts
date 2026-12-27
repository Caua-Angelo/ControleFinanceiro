import { useEffect, useState } from "react";

const CONSULTA = "(max-width: 639px)";

/** Abaixo do `lg` do Tailwind: o que ficaria lado a lado aparece um embaixo do outro. */
export const UMA_COLUNA = "(max-width: 1023px)";

/** true em telas de celular (abaixo do `sm` do Tailwind, 640px), ou quando a consulta de mídia passada é atendida. */
export function useTelaPequena(consultaMidia: string = CONSULTA) {
  const [pequena, setPequena] = useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(consultaMidia).matches);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const consulta = window.matchMedia(consultaMidia);
    const atualizar = () => setPequena(consulta.matches);
    consulta.addEventListener("change", atualizar);
    return () => consulta.removeEventListener("change", atualizar);
  }, [consultaMidia]);

  return pequena;
}
