import dayjs from "dayjs";

import type { CartaoResponse } from "../Services/CartaoService";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import { sobraDoMes } from "./barraReceita";
import { lerData, type TransacaoComCartao } from "./mesesLancamento";
import { despesasDoPeriodo } from "./orcamento";

export interface TotaisDoMes {
  /** "YYYY-MM" */
  chave: string;
  receitas: number;
  despesas: number;
  investimentos: number;
  saldo: number;
}

const MESES_DO_HISTORICO = 6;

const emCentavos = (valor: number) => Math.round(valor * 100) / 100;

/**
 * Totais dos 6 meses que terminam em `mes` ("YYYY-MM"), pelas mesmas regras dos totais do Resumo: receitas e
 * investimentos pela data, despesas por `despesasDoPeriodo`. Em "todos" não há mês final e a lista vem vazia.
 */
export function historicoTotais(
  transacoes: TransacaoComCartao[],
  compras: CompraParceladaResponse[],
  cartoes: CartaoResponse[],
  tipo: number | "todos",
  mes: string,
): TotaisDoMes[] {
  if (mes === "todos") return [];

  return Array.from({ length: MESES_DO_HISTORICO }, (_, indice) => {
    const chave = dayjs(`${mes}-01`)
      .subtract(MESES_DO_HISTORICO - 1 - indice, "month")
      .format("YYYY-MM");
    return totaisDoMes(transacoes, compras, cartoes, tipo, chave);
  });
}

/** Totais de um mês ("YYYY-MM"), pelas mesmas regras de `historicoTotais`. */
export function totaisDoMes(
  transacoes: TransacaoComCartao[],
  compras: CompraParceladaResponse[],
  cartoes: CartaoResponse[],
  tipo: number | "todos",
  chave: string,
): TotaisDoMes {
  let receitas = 0;
  let investimentos = 0;
  for (const t of transacoes) {
    if (tipo !== "todos" && t.tipo !== tipo) continue;
    if (lerData(t.data)?.format("YYYY-MM") !== chave) continue;
    if (t.finalidadeCategoria === Finalidade.Investimento) investimentos += t.valor;
    else if (t.tipo === TipoTransacao.Receita) receitas += t.valor;
  }

  const contaDespesas = tipo === "todos" || tipo === TipoTransacao.Despesa;
  const despesas = contaDespesas ? despesasDoPeriodo(transacoes, compras, cartoes, chave).reduce((total, d) => total + d.valor, 0) : 0;

  return {
    chave,
    receitas: emCentavos(receitas),
    despesas: emCentavos(despesas),
    investimentos: emCentavos(investimentos),
    saldo: sobraDoMes(receitas, despesas, investimentos),
  };
}
