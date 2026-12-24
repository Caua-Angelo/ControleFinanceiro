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
}
