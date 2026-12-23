import { api } from "./ApiService";

/** Limite por mês de uma categoria de despesa. */
export interface Orcamento {
  categoriaId: number;
  valor: number;
}

export async function listarOrcamentos() {
  const response = await api.get("/orcamentos");
  return response.data as Orcamento[];
}

/** Troca todos os limites da conta. A categoria que não for enviada fica sem limite. */
export async function definirOrcamentos(limites: Orcamento[]) {
  const response = await api.put("/orcamentos", limites);
  return response.data as Orcamento[];
}
