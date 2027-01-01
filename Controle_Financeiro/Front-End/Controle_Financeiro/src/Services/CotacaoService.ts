import { api } from "./ApiService";
import { reaproveitar } from "./respostasRecentes";

export interface CotacoesResponse {
  /** Quando os preços foram buscados, ou nulo se nunca deu para buscar. */
  buscadosEm: string | null;
  /** Último preço de cada ativo da bolsa, em reais, pelo código. */
  precos: Record<string, number>;
  semLogo: string[];
}

/** Vêm os preços de todos os ativos, para o pedido não dizer quais a pessoa tem. */
export function listarCotacoes() {
  return reaproveitar("/cotacoes", async () => (await api.get<CotacoesResponse>("/cotacoes")).data);
}

export const enderecoDoLogo = (codigo: string) => `${api.defaults.baseURL ?? ""}/cotacoes/logos/${encodeURIComponent(codigo)}`;
