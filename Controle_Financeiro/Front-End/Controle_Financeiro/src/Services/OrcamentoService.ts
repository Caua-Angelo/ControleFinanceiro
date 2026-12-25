import { api } from "./ApiService";

/** Limite por mês de uma categoria de despesa ou, sem categoria, do total de gastos: em reais ou em % da receita. */
export interface Orcamento {
  categoriaId: number | null;
  valor: number | null;
  percentual: number | null;
}

export async function listarOrcamentos() {
  const response = await api.get("/orcamentos");
  return response.data as Orcamento[];
}

/** Troca todos os limites da conta. O que não for enviado fica sem limite. */
export async function definirOrcamentos(limites: Orcamento[]) {
  const response = await api.put("/orcamentos", limites);
  return response.data as Orcamento[];
}
