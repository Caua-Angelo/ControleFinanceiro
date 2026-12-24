import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";

/** Quanto falta pagar da compra. */
export function valorEmAberto(compra: CompraParceladaResponse): number {
  return compra.parcelas.filter((parcela) => !parcela.paga).reduce((total, parcela) => total + parcela.valor, 0);
}
