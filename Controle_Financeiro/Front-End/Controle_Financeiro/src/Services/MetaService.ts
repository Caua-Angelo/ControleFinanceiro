import { api } from "./ApiService";
import { pedirAoSair } from "./pedirAoSair";
import { reaproveitar } from "./respostasRecentes";

/** Meta de economia. O total guardado hoje é o valor daqui mais a sobra dos meses, calculada em `Utils/metas.ts`. */
export interface Meta {
  id: number;
  nome: string;
  valor: number;
  /** O que já estava guardado antes, sem a sobra dos meses. */
  guardado: number;
  /** Primeiro dia do mês em que a sobra começa a contar ("YYYY-MM-01"). */
  desde: string;
  /** Primeiro dia do mês limite ("YYYY-MM-01") ou `null` sem prazo. */
  prazo: string | null;
}

export type MetaRequest = Pick<Meta, "nome" | "valor" | "prazo" | "guardado"> & {
  /** Posição na ordem, a partir de 1. Sem ela, a meta nova vai para o fim e a existente fica onde está. */
  posicao?: number;
};

/** As metas na ordem em que a sobra enche cada uma. */
export function listarMetas() {
  return reaproveitar("/metas", async () => (await api.get<Meta[]>("/metas")).data);
}

export async function criarMeta(data: MetaRequest) {
  const response = await api.post("/metas", data);
  return response.data as Meta;
}

export async function alterarMeta(id: number, data: MetaRequest) {
  const response = await api.put(`/metas/${id}`, data);
  return response.data as Meta;
}

export async function excluirMeta(id: number) {
  await api.delete(`/metas/${id}`);
}

/** A mesma exclusão, para quando a página está fechando. */
export const excluirMetaAoSair = (id: number) => pedirAoSair("DELETE", `/metas/${id}`);
