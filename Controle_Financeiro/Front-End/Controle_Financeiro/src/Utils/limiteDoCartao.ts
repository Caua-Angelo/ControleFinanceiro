import type { CartaoResponse } from "../Services/CartaoService";
import type { PagamentoFaturaResponse } from "../Services/PagamentoFaturaService";
import { proximoDiaUtil } from "./diasUteis";
import { pagamentosDaFatura, situacaoDaFatura, vencimentoNoMes, type CompraDaFatura } from "./fatura";

export interface LimiteDoCartao {
  limite: number;
  usado: number;
  /** Nunca abaixo de zero. */
  disponivel: number;
  /** Quanto o usado passa do limite. */
  passou: number;
}

/**
 * Usado = o que falta pagar das faturas cujo dia de pagar ainda não passou, com todas as parcelas que faltam.
 * As faturas cujo dia já passou contam como pagas só aqui: sem isso, os meses que ninguém marcou ocupariam o limite.
 * Compra com data depois de hoje não entra. Nulo quando o cartão não tem limite.
 */
export function limiteDoCartao(
  cartao: CartaoResponse,
  compras: CompraDaFatura[],
  pagamentos: PagamentoFaturaResponse[],
  hoje: string,
): LimiteDoCartao | null {
  if (!cartao.limite) return null;

  const porMes = new Map<string, CompraDaFatura[]>();
  compras
    .filter((compra) => compra.cartaoId === cartao.id && compra.dataCompra.slice(0, 10) <= hoje)
    .forEach((compra) => porMes.set(compra.mes, [...(porMes.get(compra.mes) ?? []), compra]));

  let usado = 0;
  porMes.forEach((doMes, mes) => {
    if (hoje > proximoDiaUtil(vencimentoNoMes(cartao.diaVencimento, mes))) return;
    usado += situacaoDaFatura(doMes, pagamentosDaFatura(pagamentos, cartao.id, mes)).falta;
  });
  usado = Math.round(usado * 100) / 100;

  return {
    limite: cartao.limite,
    usado,
    disponivel: Math.max(0, Math.round((cartao.limite - usado) * 100) / 100),
    passou: Math.max(0, Math.round((usado - cartao.limite) * 100) / 100),
  };
}
