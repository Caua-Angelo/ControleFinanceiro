import { useLocation } from "react-router-dom";

/** Vai no `state` do endereço quando uma tela muda a própria URL, como as seções do Perfil. */
interface PassosNaTela {
  /** Quantas vezes a tela mudou a URL desde que foi aberta. */
  passosNaTela: number;
  /** A tela foi a primeira desta visita. */
  abertaDireto: boolean;
}

export function usePassosNaTela(): PassosNaTela {
  const { key, state } = useLocation();
  const { passosNaTela = 0, abertaDireto = key === "default" } = (state as Partial<PassosNaTela> | null) ?? {};
  return { passosNaTela, abertaDireto };
}

/** O `state` para a próxima mudança de URL dentro da mesma tela, para o "← Voltar" não parar nela. */
export function useProximoPasso(): PassosNaTela {
  const { passosNaTela, abertaDireto } = usePassosNaTela();
  return { passosNaTela: passosNaTela + 1, abertaDireto };
}
