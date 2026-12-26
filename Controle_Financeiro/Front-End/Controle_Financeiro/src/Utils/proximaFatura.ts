import { useEffect, useState } from "react";

import { getUsuarioLogado, salvarMostrarProximaFatura } from "../Services/UsuarioService";
import { contaAberta } from "./token";
import { guardarUltimosDados, lerUltimosDados } from "./ultimosDados";

// A opção fica na conta. Este navegador guarda uma cópia, para o Resumo já abrir no mês certo.

/** Grava na conta e, se der certo, na cópia deste navegador. */
export async function definirProximaFatura(mostrar: boolean): Promise<void> {
  const conta = contaAberta();
  await salvarMostrarProximaFatura(mostrar);
  guardarUltimosDados("preferencias", { mostrarProximaFatura: mostrar }, conta);
}

/** Diz se a conta escolheu abrir na próxima fatura. Sem cópia nem resposta da API, é falso. */
export function useProximaFatura(): boolean {
  const [mostrar, setMostrar] = useState(() => lerUltimosDados("preferencias")?.mostrarProximaFatura === true);

  useEffect(() => {
    let cancelado = false;
    const conta = contaAberta();
    getUsuarioLogado()
      .then((usuario) => {
        if (cancelado) return;
        const daConta = usuario.mostrarProximaFatura ?? false;
        setMostrar(daConta);
        guardarUltimosDados("preferencias", { mostrarProximaFatura: daConta }, conta);
      })
      .catch(() => {
        // Fica a cópia deste navegador.
      });
    return () => {
      cancelado = true;
    };
  }, []);

  return mostrar;
}
