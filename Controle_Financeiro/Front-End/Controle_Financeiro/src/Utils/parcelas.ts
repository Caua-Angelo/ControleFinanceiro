import type { CompraParceladaResponse, ParcelaResponse } from "../Types/CompraParceladaResponse";
import { chaveDaFatura } from "./fatura";

const NENHUMA_FATURA_PAGA: ReadonlySet<string> = new Set();

/** A parcela está numa fatura toda paga, sem estar marcada no carnê. O carimbo dela não desfaz isso: é na fatura. */
export function pagaComAFatura(parcela: ParcelaResponse, compra: CompraParceladaResponse, faturasPagas: ReadonlySet<string>): boolean {
  return !parcela.paga && faturasPagas.has(chaveDaFatura(compra.cartaoId, parcela.dataVencimento.slice(0, 7)));
}

/** Paga no carnê ou com a fatura. */
export function parcelaPaga(parcela: ParcelaResponse, compra: CompraParceladaResponse, faturasPagas: ReadonlySet<string> = NENHUMA_FATURA_PAGA): boolean {
  return parcela.paga || pagaComAFatura(parcela, compra, faturasPagas);
}

/** Quanto falta pagar da compra. As parcelas de uma fatura toda paga contam como pagas. */
export function valorEmAberto(compra: CompraParceladaResponse, faturasPagas: ReadonlySet<string> = NENHUMA_FATURA_PAGA): number {
  return compra.parcelas.filter((parcela) => !parcelaPaga(parcela, compra, faturasPagas)).reduce((total, parcela) => total + parcela.valor, 0);
}
