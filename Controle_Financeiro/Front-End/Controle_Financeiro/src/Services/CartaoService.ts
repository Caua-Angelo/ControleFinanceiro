
import { api } from "./ApiService";
import { pedirAoSair } from "./pedirAoSair";
import { reaproveitar } from "./respostasRecentes";

export interface CartaoRequest {
  nome: string;
  imagem: string;
  diaFechamento: number;
  diaVencimento: number;
  /** Limite de crédito; nulo quando a pessoa não informou. */
  limite?: number | null;
}

export interface CartaoResponse {
  id: number;
  nome: string;
  imagem: string;
  diaFechamento: number;
  diaVencimento: number;
  /** Limite de crédito; nulo ou ausente quando a pessoa não informou. */
  limite?: number | null;
}

export async function criarCartao(data: CartaoRequest) {
  const response = await api.post("/Cartao", data);
  return response.data;
}

export function consultarCartoes(): Promise<CartaoResponse[]> {
  return reaproveitar("/Cartao", async () => (await api.get<CartaoResponse[]>("/Cartao")).data);
}

export async function consultarCartao(id: number): Promise<CartaoResponse> {
  const response = await api.get(`/Cartao/${id}`);
  return response.data;
}

export async function alterarCartao(
  id: number,
  data: CartaoRequest
) {
  const response = await api.put(`/Cartao/${id}`, data);
  return response.data;
}

export async function deletarCartao(id: number) {
  return api.delete(`/Cartao/${id}`);
}

/** A mesma exclusão, para quando a página está fechando. */
export const deletarCartaoAoSair = (id: number) => pedirAoSair("DELETE", `/Cartao/${id}`);
