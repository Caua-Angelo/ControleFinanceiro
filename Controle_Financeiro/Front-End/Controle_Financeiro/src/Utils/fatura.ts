import dayjs from "dayjs";

import type { CartaoResponse } from "../Services/CartaoService";
import type { PagamentoFaturaResponse } from "../Services/PagamentoFaturaService";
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
  categoriaId: number;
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
  situacao: SituacaoDaFatura;
}

/** Quanto da fatura já foi pago, pelo carnê ou por pagamentos registrados, e quanto falta. */
export interface SituacaoDaFatura {
  /** Parcelas marcadas como pagas no carnê. */
  pagoNoCarne: number;
  /** Pagamentos registrados desta fatura, do mais antigo ao mais novo. */
  pagamentos: PagamentoFaturaResponse[];
  pagoRegistrado: number;
  /** Nunca abaixo de zero. */
  falta: number;
  /** Tudo pago. Uma compra nova reabre a conta sozinha. */
  paga: boolean;
  /** Dia do último pagamento registrado, quando a fatura está paga e houve algum; "YYYY-MM-DD". */
  pagaEm: string | null;
  /** Quanto os pagamentos passam do total, depois de uma compra excluída. Não vai para o mês seguinte. */
  sobra: number;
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
  /** Quanto ainda falta pagar. */
  falta: number;
  paga: boolean;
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
            categoriaId: compra.categoriaId,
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
        categoriaId: transacao.categoriaId,
      },
    ];
  });

  return [...parcelas, ...aVista];
}

export function somarCompras(compras: CompraDaFatura[]): number {
  return compras.reduce((soma, compra) => soma + compra.valor, 0);
}

const emCentavos = (valor: number) => Math.round(valor * 100) / 100;

/** Os pagamentos registrados de uma fatura. `mes` é "YYYY-MM". */
export function pagamentosDaFatura(pagamentos: PagamentoFaturaResponse[], cartaoId: number, mes: string): PagamentoFaturaResponse[] {
  return pagamentos
    .filter((pagamento) => pagamento.cartaoId === cartaoId && pagamento.mes.startsWith(mes))
    .sort((a, b) => a.data.localeCompare(b.data) || a.id - b.id);
}

/** Falta pagar = total − parcelas pagas no carnê − pagamentos registrados, nunca abaixo de zero. */
export function situacaoDaFatura(compras: CompraDaFatura[], pagamentos: PagamentoFaturaResponse[]): SituacaoDaFatura {
  const total = somarCompras(compras);
  const pagoNoCarne = somarCompras(compras.filter((compra) => compra.paga));
  const pagoRegistrado = pagamentos.reduce((soma, pagamento) => soma + pagamento.valor, 0);
  const resto = emCentavos(total - pagoNoCarne - pagoRegistrado);
  const paga = compras.length > 0 && resto <= 0;
  return {
    pagoNoCarne,
    pagamentos,
    pagoRegistrado,
    falta: Math.max(0, resto),
    paga,
    pagaEm: paga && pagamentos.length > 0 ? pagamentos[pagamentos.length - 1].data.slice(0, 10) : null,
    sobra: Math.max(0, -resto),
  };
}

/** Chave "cartão-mês" das faturas todas pagas, para o carnê mostrar a parcela paga com a fatura. */
export function faturasPagas(compras: CompraDaFatura[], pagamentos: PagamentoFaturaResponse[]): Set<string> {
  const porFatura = new Map<string, CompraDaFatura[]>();
  compras.forEach((compra) => {
    const chave = chaveDaFatura(compra.cartaoId, compra.mes);
    porFatura.set(chave, [...(porFatura.get(chave) ?? []), compra]);
  });
  const pagas = new Set<string>();
  porFatura.forEach((daFatura, chave) => {
    const { cartaoId, mes } = daFatura[0];
    if (situacaoDaFatura(daFatura, pagamentosDaFatura(pagamentos, cartaoId, mes)).paga) pagas.add(chave);
  });
  return pagas;
}

export const chaveDaFatura = (cartaoId: number, mes: string) => `${cartaoId}-${mes}`;

/** Vencimento do cartão no mês "YYYY-MM"; em mês curto, vale o último dia. */
export function vencimentoNoMes(diaVencimento: number, mes: string): string {
  const inicio = dayjs(`${mes}-01`);
  return inicio.date(Math.min(diaVencimento, inicio.daysInMonth())).format("YYYY-MM-DD");
}

/** Fatura do mês de cada cartão; cartão sem compra no mês fica de fora. */
export function faturasDoMes(
  compras: CompraDaFatura[],
  cartoes: CartaoResponse[],
  mes: string,
  pagamentos: PagamentoFaturaResponse[] = [],
): FaturaPorCartao[] {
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
        situacao: situacaoDaFatura(doCartao, pagamentosDaFatura(pagamentos, cartao.id, mes)),
      };
    })
    .filter((fatura) => fatura.quantidade > 0);
}

/** Faturas pagas no mês "YYYY-MM", inclusive a do mês anterior que o fim de semana ou o feriado empurrou para este. */
export function pagamentosDoMes(
  compras: CompraDaFatura[],
  cartoes: CartaoResponse[],
  mes: string,
  pagamentos: PagamentoFaturaResponse[] = [],
): PagamentoDeFatura[] {
  const mesAnterior = dayjs(`${mes}-01`).subtract(1, "month").format("YYYY-MM");
  return [mesAnterior, mes]
    .flatMap((mesFatura) =>
      faturasDoMes(compras, cartoes, mesFatura, pagamentos).map((fatura) => ({
        chave: `f-${mesFatura}-${fatura.cartaoId}`,
        cartaoNome: fatura.cartaoNome,
        total: fatura.total,
        mes: mesFatura,
        vencimento: fatura.vencimento,
        data: fatura.pagamento,
        falta: fatura.situacao.falta,
        paga: fatura.situacao.paga,
      })),
    )
    .filter((pagamento) => pagamento.data.startsWith(mes))
    .sort((a, b) => a.data.localeCompare(b.data));
}
