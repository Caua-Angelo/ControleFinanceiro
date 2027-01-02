import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import type { TransacaoResponse } from "../Types/TransacaoResponse";

type Lancamento = Pick<TransacaoResponse, "valor" | "tipo" | "finalidadeCategoria" | "custoDaVenda">;

export interface ValorNosTotais {
  /** Quanto entra em Receitas. Negativo numa venda com prejuízo. */
  receita: number;
  /** Quanto entra em Investimentos. Negativo numa venda: o custo das ações volta para a conta. */
  investimento: number;
}

/**
 * Quanto cada lançamento soma em Receitas e em Investimentos. Toda soma desses totais passa por aqui.
 * Venda com custo calculado: só o lucro (ou o prejuízo) é receita, e o custo sai dos investimentos. Assim
 * receitas menos investimentos dá o mesmo que antes, e o que sobrou no mês não muda.
 * Despesas não passam por aqui: elas têm as regras do cartão e das parcelas.
 */
export function valorNosTotais(t: Lancamento): ValorNosTotais {
  const valor = Number(t.valor) || 0;
  // Despesa antiga com categoria de investimento conta como investimento.
  if (t.finalidadeCategoria === Finalidade.Investimento) return { receita: 0, investimento: valor };
  if (t.tipo !== TipoTransacao.Receita) return { receita: 0, investimento: 0 };
  if (t.custoDaVenda == null) return { receita: valor, investimento: 0 };
  const custo = Number(t.custoDaVenda) || 0;
  return { receita: Math.round((valor - custo) * 100) / 100, investimento: -custo };
}

/** O que a lista e o calendário mostram como valor do lançamento: o resultado da venda calculada, ou o próprio valor. */
export function valorNaLista(t: Lancamento): number {
  if (t.tipo === TipoTransacao.Receita && t.custoDaVenda != null && t.finalidadeCategoria !== Finalidade.Investimento) {
    return valorNosTotais(t).receita;
  }
  return Number(t.valor) || 0;
}

/** Quanto uma despesa soma nos gastos: a devolução (estorno ou reembolso) entra negativa e abate o que foi gasto. */
export function valorDaDespesa(t: Pick<TransacaoResponse, "valor" | "devolucao">): number {
  const valor = Number(t.valor) || 0;
  return t.devolucao ? -valor : valor;
}
