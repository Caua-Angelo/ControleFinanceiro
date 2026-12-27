import { useState } from "react";
import { contaAberta } from "./token";

/** Uma por conta, para outra pessoa no mesmo navegador ainda ver o guia. */
const chave = () => `primeiros-passos-dispensado-${contaAberta() ?? "sem-conta"}`;

function foiDispensado() {
  try {
    return localStorage.getItem(chave()) !== null;
  } catch {
    return false;
  }
}

/** Se a pessoa dispensou os primeiros passos neste navegador. Sair da conta não apaga a escolha. */
export function usePrimeirosPassosDispensados() {
  const [dispensado, setDispensado] = useState(foiDispensado);

  function dispensar() {
    setDispensado(true);
    try {
      localStorage.setItem(chave(), "1");
    } catch {
      // Sem localStorage, o card some só até a página abrir de novo.
    }
  }

  return [dispensado, dispensar] as const;
}
