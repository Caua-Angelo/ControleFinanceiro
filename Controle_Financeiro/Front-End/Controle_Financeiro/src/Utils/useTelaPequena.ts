import { useEffect, useState } from "react";

const CONSULTA = "(max-width: 639px)";

/** true em telas de celular (abaixo do `sm` do Tailwind, 640px). */
export function useTelaPequena() {
  const [pequena, setPequena] = useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(CONSULTA).matches);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const consulta = window.matchMedia(CONSULTA);
    const atualizar = () => setPequena(consulta.matches);
    consulta.addEventListener("change", atualizar);
    return () => consulta.removeEventListener("change", atualizar);
  }, []);

  return pequena;
}
