import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Trocar de tela ou de aba começa do topo. O Voltar do navegador fica com a posição que o navegador guardou. */
export function AbrirNoTopo() {
  const { pathname, search } = useLocation();
  const tipo = useNavigationType();
  const tela = `${pathname}?${new URLSearchParams(search).get("aba") ?? ""}`;

  useLayoutEffect(() => {
    if (tipo !== "POP") window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só a troca de tela conta; escolher um mês não pode mover a página
  }, [tela]);

  return null;
}
