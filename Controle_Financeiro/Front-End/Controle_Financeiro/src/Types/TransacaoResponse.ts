import type { TipoTransacao } from "./TipoTransacao";

export interface TransacaoResponse {
  id: number;
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  usuarioId: number;
  usuarioNome: string;
  categoriaId: number;
  categoriaDescricao: string;
  finalidadeCategoria: number;
  data: string;
  /** Preenchido quando a transação foi lançada por uma recorrência. */
  recorrenciaId?: number | null;
  /** Preenchido quando a transação veio de um extrato importado. */
  identificadorImportacao?: string | null;
  /** Quantidade comprada ou vendida, em investimentos e vendas. Vazia nos lançamentos antigos. */
  quantidade?: number | null;
  /** Despesa marcada como dinheiro devolvido (estorno ou reembolso): diminui os gastos em vez de somar. */
  devolucao?: boolean;
  /**
   * Calculado no site (`comCustoDasVendas`), só em vendas: o preço médio vezes a quantidade vendida.
   * Vazio quando falta alguma quantidade, e aí a venda conta inteira como receita.
   */
  custoDaVenda?: number | null;
  /** Calculado junto com o custo: a categoria em que o ativo vendido foi comprado. */
  categoriaDaCompra?: string | null;
}
