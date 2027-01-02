import { api } from "./ApiService";
import { pedirAoSair } from "./pedirAoSair";
import { reaproveitar } from "./respostasRecentes";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";

export interface CompraParceladaRequest {
  descricao: string;
  valorTotal: number;
  quantidadeParcelas: number;
  dataCompra: string;
  cartaoId: number;
  categoriaId: number;
}

export type CompraParceladaAtualizarRequest = CompraParceladaRequest;

export function listarComprasParceladas() {
  return reaproveitar("/CompraParcelada", async () => (await api.get<CompraParceladaResponse[]>("/CompraParcelada")).data);
}

export async function consultarCompraParceladaPorId(id: number) {
  const response = await api.get(`/CompraParcelada/${id}`);
  return response.data as CompraParceladaResponse;
}

export async function criarCompraParcelada(data: CompraParceladaRequest) {
  const response = await api.post("/CompraParcelada", data);
  return response.data as CompraParceladaResponse;
}

export async function atualizarCompraParcelada(id: number, data: CompraParceladaAtualizarRequest) {
  const response = await api.put(`/CompraParcelada/${id}`, data);
  return response.data as CompraParceladaResponse;
}

export async function deletarCompraParcelada(id: number) {
  await api.delete(`/CompraParcelada/${id}`);
}

export async function marcarParcelaComoPaga(parcelaId: number) {
  await api.patch(`/CompraParcelada/parcelas/${parcelaId}/pagar`);
}

export async function reabrirParcela(parcelaId: number) {
  await api.patch(`/CompraParcelada/parcelas/${parcelaId}/reabrir`);
}

/** A mesma exclusão, para quando a página está fechando. */
export const deletarCompraParceladaAoSair = (id: number) => pedirAoSair("DELETE", `/CompraParcelada/${id}`);
