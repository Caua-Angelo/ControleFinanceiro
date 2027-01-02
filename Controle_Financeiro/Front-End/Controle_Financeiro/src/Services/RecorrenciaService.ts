import type { RecorrenciaResponse } from "../Types/RecorrenciaResponse";
import type { TipoTransacao } from "../Types/TipoTransacao";
import { api } from "./ApiService";
import { pedirAoSair } from "./pedirAoSair";

export interface RecorrenciaRequest {
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  categoriaId: number;
  cartaoId: number | null;
  /** Primeiro lançamento ("YYYY-MM-DD"). */
  data: string;
  mesFinal: string | null;
}

export interface RecorrenciaAtualizarRequest {
  descricao: string;
  valor: number;
  categoriaId: number;
  cartaoId: number | null;
  diaDoMes: number;
  mesFinal: string | null;
}

export async function listarRecorrencias() {
  const response = await api.get("/recorrencias");
  return response.data as RecorrenciaResponse[];
}

export async function criarRecorrencia(data: RecorrenciaRequest) {
  const response = await api.post("/recorrencias", data);
  return response.data as RecorrenciaResponse;
}

export async function atualizarRecorrencia(id: number, data: RecorrenciaAtualizarRequest) {
  const response = await api.put(`/recorrencias/${id}`, data);
  return response.data as RecorrenciaResponse;
}

export async function pausarRecorrencia(id: number) {
  await api.patch(`/recorrencias/${id}/pausar`);
}

export async function retomarRecorrencia(id: number) {
  await api.patch(`/recorrencias/${id}/retomar`);
}

export async function deletarRecorrencia(id: number) {
  await api.delete(`/recorrencias/${id}`);
}

/** A mesma exclusão, para quando a página está fechando. */
export const deletarRecorrenciaAoSair = (id: number) => pedirAoSair("DELETE", `/recorrencias/${id}`);
