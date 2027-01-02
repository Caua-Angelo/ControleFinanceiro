import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import type { IdAbaResumo } from "./resumo";

/** O que do Resumo fica no endereço e volta com ele: o mês, a fatura e o período de cada lugar. */
export const PERIODOS_NO_ENDERECO = ["analise", "investimentos", "gastos", "faturas"] as const;
const LEMBRADOS = ["mes", "fatura", ...PERIODOS_NO_ENDERECO];

// O mês, a fatura e os períodos que estavam no Resumo, para voltar a eles por uma aba. Só em memória: outra visita abre no mês de sempre.
let mesesDoResumo = new URLSearchParams();

/** Guarda os meses do Resumo enquanto ele está aberto. Fica no layout, que continua montado na troca de tela. */
export function useLembrarMeses() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (pathname !== "/") return;
    mesesDoResumo = new URLSearchParams([...new URLSearchParams(search)].filter(([nome]) => LEMBRADOS.includes(nome)));
  }, [pathname, search]);
}

/** Endereço de cada aba. No Resumo, leva tudo o que já está na URL; nas outras telas, os meses escolhidos por último. */
export function useEnderecoDaAba() {
  const { pathname, search } = useLocation();

  return (aba: IdAbaResumo) => {
    const noResumo = pathname === "/";
    const parametros = new URLSearchParams(noResumo ? search : mesesDoResumo);
    // Fora do Resumo, o link da Visão geral fica com ?aba=, porque o logo ao lado já leva a "/" e o WAVE acusa dois links iguais juntos.
    if (aba === "visao-geral" && noResumo) parametros.delete("aba");
    else parametros.set("aba", aba);
    const busca = parametros.toString();
    return busca ? `/?${busca}` : "/";
  };
}
