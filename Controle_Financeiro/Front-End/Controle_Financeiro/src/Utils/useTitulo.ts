import { useEffect } from "react";

import { NOME_MARCA } from "../theme/marca";

/** Título da aba do navegador: "Transações · Octapod". */
export function useTitulo(tela: string) {
  useEffect(() => {
    document.title = `${tela} · ${NOME_MARCA}`;
  }, [tela]);
}
