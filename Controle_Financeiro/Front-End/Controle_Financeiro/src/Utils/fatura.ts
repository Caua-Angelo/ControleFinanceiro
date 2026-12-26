import dayjs from "dayjs";

import type { CartaoResponse } from "../Services/CartaoService";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { TipoTransacao } from "../Types/TipoTransacao";
import { proximoDiaUtil } from "./diasUteis";
import { cartaoIdDaTransacao, lerData, mesCompetenciaTransacao, type TransacaoComCartao } from "./mesesLancamento";

export interface CompraDaFatura {
  id: number;
  valor: number;
  /** Mês da fatura, "YYYY-MM". */
  mes: string;
  dataCompra: string;
  descricaoCompra: string;
  origem: "parcela" | "avista";
  /** Só a parcela tem marca de paga; a compra à vista fica sempre `false`. */
  paga: boolean;
  cartaoId: number;
}

export interface FaturaPorCartao {
  cartaoId: number;
  cartaoNome: string;
  total: number;
  quantidade: number;
  compras: CompraDaFatura[];
  /** Vencimento do cartão no mês da fatura, "YYYY-MM-DD". */
  vencimento: string;
  /** Dia em que a fatura é paga: o vencimento ou o próximo dia útil. Pode cair no mês seguinte. */
  pagamento: string;
}

/** Fatura mostrada no calendário, no dia em que é paga. */
export interface PagamentoDeFatura {
  chave: string;
  cartaoNome: string;
  total: number;
  /** Mês da fatura, "YYYY-MM". */
  mes: string;
  vencimento: string;
  /** Dia do pagamento, "YYYY-MM-DD". */
  data: string;
}

/**
 * Tudo o que entra nas faturas dos cartões cadastrados, de todos os meses. Compra no cartão conta no mês da fatura
 * e parcela no mês em que vence, paga ou não. O total, o gráfico e a aba usam esta mesma lista, para nunca discordarem.
 */
export function comprasDasFaturas(
  transacoes: TransacaoComCartao[],
  compras: CompraParceladaResponse[],
  cartoes: CartaoResponse[],
): CompraDaFatura[] {
  const cadastrados = new Set(cartoes.map((cartao) => cartao.id));

  const parcelas = compras
    .filter((compra) => cadastrados.has(compra.cartaoId))
    .flatMap((compra) =>
      (compra.parcelas ?? []).flatMap((parcela): CompraDaFatura[] => {
        const vencimento = lerData(parcela.dataVencimento);
        if (!vencimento) return [];
        return [
          {
            id: parcela.id,
            valor: Number(parcela.valor) || 0,
            mes: vencimento.format("YYYY-MM"),
            dataCompra: compra.dataCompra,
            descricaoCompra: compra.descricao,
            origem: "parcela",
            paga: parcela.paga,
            cartaoId: compra.cartaoId,
          },
        ];
      }),
    );

  const aVista = transacoes.flatMap((transacao): CompraDaFatura[] => {
    const cartaoId = cartaoIdDaTransacao(transacao);
    const mes = mesCompetenciaTransacao(transacao, cartoes);
    if (transacao.tipo !== TipoTransacao.Despesa || cartaoId === null || !cadastrados.has(cartaoId) || !mes) return [];
    return [
      {
        id: transacao.id,
        valor: Number(transacao.valor) || 0,
        mes: mes.format("YYYY-MM"),
        dataCompra: transacao.data,
        descricaoCompra: transacao.descricao,
        origem: "avista",
        paga: false,
        cartaoId,
      },
    ];
  });

  return [...parcelas, ...aVista];
}

export function somarCompras(compras: CompraDaFatura[]): number {
  return compras.reduce((soma, compra) => soma + compra.valor, 0);
}

/** Vencimento do cartão no mês "YYYY-MM"; em mês curto, vale o último dia. */
export function vencimentoNoMes(diaVencimento: number, mes: string): string {
  const inicio = dayjs(`${mes}-01`);
  return inicio.date(Math.min(diaVencimento, inicio.daysInMonth())).format("YYYY-MM-DD");
}

/** Fatura do mês de cada cartão; cartão sem compra no mês fica de fora. */
export function faturasDoMes(compras: CompraDaFatura[], cartoes: CartaoResponse[], mes: string): FaturaPorCartao[] {
  return cartoes
    .map((cartao) => {
      const doCartao = compras.filter((compra) => compra.mes === mes && compra.cartaoId === cartao.id);
      const vencimento = vencimentoNoMes(cartao.diaVencimento, mes);
      return {
        cartaoId: cartao.id,
        cartaoNome: cartao.nome,
        total: somarCompras(doCartao),
        quantidade: doCartao.length,
        compras: doCartao,
        vencimento,
        pagamento: proximoDiaUtil(vencimento),
      };
    })
    .filter((fatura) => fatura.quantidade > 0);
}

/** Mês que a aba Cartões abre: o atual enquanto alguma fatura dele ainda pode ser paga, e depois o próximo. "YYYY-MM". */
export function mesDaProximaFatura(compras: CompraDaFatura[], cartoes: CartaoResponse[], hoje: string): string {
  const mesAtual = hoje.slice(0, 7);
  const aindaVence = faturasDoMes(compras, cartoes, mesAtual).some((fatura) => fatura.pagamento >= hoje);
  if (aindaVence || cartoes.length === 0) return mesAtual;
  return dayjs(`${mesAtual}-01`).add(1, "month").format("YYYY-MM");
}

/** Faturas pagas no mês "YYYY-MM", inclusive a do mês anterior que o fim de semana ou o feriado empurrou para este. */
export function pagamentosDoMes(compras: CompraDaFatura[], cartoes: CartaoResponse[], mes: string): PagamentoDeFatura[] {
  const mesAnterior = dayjs(`${mes}-01`).subtract(1, "month").format("YYYY-MM");
  return [mesAnterior, mes]
    .flatMap((mesFatura) =>
      faturasDoMes(compras, cartoes, mesFatura).map((fatura) => ({
        chave: `f-${mesFatura}-${fatura.cartaoId}`,
        cartaoNome: fatura.cartaoNome,
        total: fatura.total,
        mes: mesFatura,
        vencimento: fatura.vencimento,
        data: fatura.pagamento,
      })),
    )
    .filter((pagamento) => pagamento.data.startsWith(mes))
    .sort((a, b) => a.data.localeCompare(b.data));
}
