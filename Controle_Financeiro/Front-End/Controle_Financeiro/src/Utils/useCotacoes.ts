import { useEffect, useMemo, useState } from "react";

import { listarCotacoes, type CotacoesResponse } from "../Services/CotacaoService";
import { useMoeda } from "./moeda";

export interface Cotacoes {
  situacao: "buscando" | "prontas" | "falhou" | "outra-moeda";
  /** Vazio enquanto não há preços para mostrar. */
  precos: Record<string, number>;
  semLogo: string[];
  buscadosEm: string | null;
}

/** Preços dos ativos da bolsa. Uma falha não atrapalha a tela: a carteira fica com o valor pago. */
export function useCotacoes(): Cotacoes {
  const emReal = useMoeda() === "BRL";
  const [resposta, setResposta] = useState<CotacoesResponse | "falhou" | null>(null);

  useEffect(() => {
    let montado = true;
    listarCotacoes().then(
      (recebida) => montado && setResposta(recebida),
      () => montado && setResposta("falhou"),
    );
    return () => {
      montado = false;
    };
  }, []);

  return useMemo(() => {
    const semPrecos = { precos: {}, buscadosEm: null, semLogo: typeof resposta === "object" ? (resposta?.semLogo ?? []) : [] };
    // A cotação é em real, e o site não converte valores.
    if (!emReal) return { ...semPrecos, situacao: "outra-moeda" };
    if (resposta === null) return { ...semPrecos, situacao: "buscando" };
    if (resposta === "falhou" || !resposta.buscadosEm) return { ...semPrecos, situacao: "falhou" };
    return { ...resposta, situacao: "prontas" };
  }, [resposta, emReal]);
}
