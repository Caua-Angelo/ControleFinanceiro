import { useTema } from "../Utils/tema";
import { cores, coresEscuras, letrasEscuras } from "./cores";

const CLARO = { cores, letras: cores };
const ESCURO = { cores: coresEscuras, letras: letrasEscuras };

/** Cores do modo atual, para onde uma classe do Tailwind não serve. `letras` são os tons de texto, linha e ícone. */
export function useCores() {
  return useTema().tema === "escuro" ? ESCURO : CLARO;
}
