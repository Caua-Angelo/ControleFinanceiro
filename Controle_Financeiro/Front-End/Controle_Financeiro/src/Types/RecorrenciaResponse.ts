import type { TipoTransacao } from "./TipoTransacao";

export interface RecorrenciaResponse {
  id: number;
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  categoriaId: number;
  categoriaDescricao: string;
  cartaoId: number | null;
  cartaoNome: string | null;
  diaDoMes: number;
  /** "YYYY-MM-DD" */
  proximaData: string;
  /** Primeiro dia do último mês ("YYYY-MM-01") ou `null` para não acabar. */
  mesFinal: string | null;
  situacao: "ativa" | "pausada" | "encerrada";
}
