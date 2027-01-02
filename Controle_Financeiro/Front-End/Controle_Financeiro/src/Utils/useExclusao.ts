import { useCallback, useEffect, useState } from "react";

import { enviarExclusaoPendente, excluirComDesfazer, type Exclusao } from "./exclusaoComDesfazer";

type Pedido = Pick<Exclusao, "texto" | "enviar" | "aoSair" | "falha"> & {
  /** Depois que a API excluiu, como buscar a lista de novo. */
  depois?: () => unknown;
};

/** Exclusão com "Desfazer" numa lista: quem usa tira da tela os `escondidos`, que voltam se a pessoa desfaz ou a API recusa. */
export function useExclusao() {
  const [escondidos, setEscondidos] = useState<ReadonlySet<number>>(() => new Set());
  const [dono] = useState(() => ({}));

  // Ao sair da tela, a exclusão no prazo vai na hora: voltando, a lista já vem sem ela.
  useEffect(() => () => void enviarExclusaoPendente(dono), [dono]);

  const excluir = useCallback(
    (ids: number[], { depois, ...pedido }: Pedido) => {
      const mostrar = () => setEscondidos((atuais) => new Set([...atuais].filter((id) => !ids.includes(id))));
      setEscondidos((atuais) => new Set([...atuais, ...ids]));
      excluirComDesfazer({
        ...pedido,
        dono,
        aoDesfazer: mostrar,
        // O que foi excluído continua escondido, mesmo se a lista nova demorar: o id não volta a ser usado.
        aoTerminar: (excluiu) => void (excluiu ? depois?.() : mostrar()),
      });
    },
    [dono],
  );

  return { escondidos, excluir };
}

/** A lista sem os escondidos. É a mesma lista quando não há nenhum, para não refazer contas. */
export const semEscondidos = <T extends { id: number }>(lista: T[], escondidos: ReadonlySet<number>) =>
  escondidos.size === 0 ? lista : lista.filter((item) => !escondidos.has(item.id));
