import { createContext, useContext } from "react";

import { useTema, type Tema } from "../Utils/tema";
import { cores, coresEscuras, letrasEscuras } from "./cores";

const CLARO = { cores, letras: cores };
const ESCURO = { cores: coresEscuras, letras: letrasEscuras };

/** Modo de um pedaço da tela que não segue o do site, como a barra do Resumo sobre o cabeçalho escuro (RegiaoEscura). */
export const TemaDaRegiao = createContext<Tema | null>(null);

/** Cores do modo atual, para onde uma classe do Tailwind não serve. `letras` são os tons de texto, linha e ícone. */
export function useCores() {
  const doSite = useTema().tema;
  const daRegiao = useContext(TemaDaRegiao);
  return (daRegiao ?? doSite) === "escuro" ? ESCURO : CLARO;
}
