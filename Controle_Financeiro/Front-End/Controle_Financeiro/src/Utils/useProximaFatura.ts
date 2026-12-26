import { useEffect, useState } from "react";

import { getUsuarioLogado } from "../Services/UsuarioService";

/** Diz se a conta escolheu abrir a aba Cartões na próxima fatura. Falso até a resposta chegar ou se ela falhar. */
export function useProximaFatura(): boolean {
  const [mostrar, setMostrar] = useState(false);

  useEffect(() => {
    let cancelado = false;
    getUsuarioLogado()
      .then((usuario) => {
        if (!cancelado) setMostrar(usuario.mostrarProximaFatura ?? false);
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, []);

  return mostrar;
}
