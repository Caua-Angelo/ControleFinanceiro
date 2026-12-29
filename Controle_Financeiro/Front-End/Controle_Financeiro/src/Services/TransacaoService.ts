import type { TransacaoResponse } from "../Types/TransacaoResponse";
import type { TipoTransacao } from "../Types/TipoTransacao";
import { api } from "./ApiService";
import { reaproveitar } from "./respostasRecentes";


export interface TransacaoRequest {
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  categoriaId: number;
  data: string;
  cartaoId?: number | null;
  /** Só em investimentos e vendas. */
  quantidade?: number | null;
  /** Só em despesas: dinheiro que voltou (estorno ou reembolso). */
  devolucao?: boolean;
}

export function listarTransacoes() {
  return reaproveitar("/transacoes", async () => (await api.get<TransacaoResponse[]>("/transacoes")).data);
}

export async function consultarTransacaoPorId(id: number) {
  const response = await api.get(`/transacoes/${id}`);
  return response.data as TransacaoResponse;
}

export async function criarTransacao(data: TransacaoRequest) {
  const response = await api.post("/transacoes", data);
  return response.data as TransacaoResponse;
}

export interface LinhaImportarRequest {
  identificador: string;
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  categoriaId: number;
  data: string;
  cartaoId: number | null;
  /** Estorno no cartão lido do extrato. */
  devolucao?: boolean;
}

/** Grava todas as linhas ou nenhuma. As que já tinham sido importadas voltam contadas em `repetidas`. */
export async function importarTransacoes(linhas: LinhaImportarRequest[]) {
  const response = await api.post("/transacoes/importar", { linhas });
  return response.data as { importadas: number; repetidas: number };
}

export async function alterarTransacao(id: number, data: TransacaoRequest) {
  const response = await api.put(`/transacoes/${id}`, data);
  return response.data as TransacaoResponse;
}

export async function deletarTransacao(id: number) {
  await api.delete(`/transacoes/${id}`);
}

/** Exclui todas as transações ou nenhuma (até 500 por pedido). */
export async function excluirTransacoes(ids: number[]) {
  await api.post("/transacoes/excluir", { ids });
}

/**
 * A mesma exclusão, para quando a página está fechando: o navegador termina o pedido mesmo com a aba fechada.
 * Não espera a resposta.
 */
export function excluirTransacoesAoSair(ids: number[]) {
  const token = localStorage.getItem("token");
  if (!token) return;
  void fetch(`${api.defaults.baseURL}/transacoes/excluir`, {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ ids }),
  }).catch(() => {});
}

/** Põe a mesma categoria em todas as transações ou em nenhuma. */
export async function trocarCategoriaDasTransacoes(ids: number[], categoriaId: number) {
  await api.put("/transacoes/categoria", { ids, categoriaId });
}
