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
}
