import { api } from "./ApiService";

/** Meta de economia. O total guardado é informado pela pessoa e não tem ligação com as transações. */
export interface Meta {
  id: number;
  nome: string;
  valor: number;
  guardado: number;
  /** Primeiro dia do mês limite ("YYYY-MM-01") ou `null` sem prazo. */
  prazo: string | null;
}

export type MetaRequest = Pick<Meta, "nome" | "valor" | "prazo">;

export async function listarMetas() {
  const response = await api.get("/metas");
  return response.data as Meta[];
}

export async function criarMeta(data: MetaRequest) {
  const response = await api.post("/metas", data);
  return response.data as Meta;
}

export async function alterarMeta(id: number, data: MetaRequest) {
  const response = await api.put(`/metas/${id}`, data);
  return response.data as Meta;
}

export async function guardarNaMeta(id: number, valor: number) {
  const response = await api.patch(`/metas/${id}/guardar`, { valor });
  return response.data as Meta;
}

export async function retirarDaMeta(id: number, valor: number) {
  const response = await api.patch(`/metas/${id}/retirar`, { valor });
  return response.data as Meta;
}

export async function excluirMeta(id: number) {
  await api.delete(`/metas/${id}`);
}
