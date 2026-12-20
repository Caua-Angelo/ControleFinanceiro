import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";

export type GrupoLancamento = "receita" | "despesa" | "investimento";

// Lançamentos antigos podem ter tipo Despesa com categoria de investimento; os totais do Resumo
// já contam esses como investimento, então a cor segue a mesma regra.
export function grupoDoLancamento(tipo: number, finalidadeCategoria?: number): GrupoLancamento {
  if (tipo === TipoTransacao.Investimento || finalidadeCategoria === Finalidade.Investimento) return "investimento";
  if (tipo === TipoTransacao.Receita) return "receita";
  return "despesa";
}

// Classe de cor do valor de um lançamento (verde, vermelho ou azul).
export function classeTextoDoTipo(tipo: number, finalidadeCategoria?: number): string {
  return `text-${grupoDoLancamento(tipo, finalidadeCategoria)}`;
}
