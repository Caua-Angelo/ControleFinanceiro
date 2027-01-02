import { api } from "./ApiService";
import { pedirAoSair } from "./pedirAoSair";
import { reaproveitar } from "./respostasRecentes";

/** Quanto a pessoa pagou de uma fatura. Não é despesa: as compras já contam nos gastos do mês. */
export interface PagamentoFaturaResponse {
  id: number;
  cartaoId: number;
  /** Primeiro dia do mês da fatura, "YYYY-MM-01". */
  mes: string;
  valor: number;
  /** Dia em que foi pago, "YYYY-MM-DD". */
  data: string;
}

export interface PagamentoFaturaRequest {
  cartaoId: number;
  /** Mês da fatura, "YYYY-MM". */
  mes: string;
  valor: number;
  data: string;
}

export function listarPagamentosFatura(): Promise<PagamentoFaturaResponse[]> {
  return reaproveitar("/pagamentos-fatura", async () => (await api.get<PagamentoFaturaResponse[]>("/pagamentos-fatura")).data);
}

export async function registrarPagamentoFatura({ mes, ...pagamento }: PagamentoFaturaRequest): Promise<PagamentoFaturaResponse> {
  return (await api.post<PagamentoFaturaResponse>("/pagamentos-fatura", { ...pagamento, mes: `${mes}-01` })).data;
}

export async function excluirPagamentoFatura(id: number) {
  await api.delete(`/pagamentos-fatura/${id}`);
}

/** A mesma exclusão, para quando a página está fechando. */
export const excluirPagamentoFaturaAoSair = (id: number) => pedirAoSair("DELETE", `/pagamentos-fatura/${id}`);
