import dayjs from "dayjs";

import type { CartaoResponse } from "../Services/CartaoService";
import type { PagamentoFaturaResponse } from "../Services/PagamentoFaturaService";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { TipoTransacao } from "../Types/TipoTransacao";
import { proximoDiaUtil } from "./diasUteis";
import { cartaoIdDaTransacao, lerData, mesCompetenciaTransacao, type TransacaoComCartao } from "./mesesLancamento";
import { valorDaDespesa } from "./valorNosTotais";

export interface CompraDaFatura {
  id: number;
  valor: number;
  /** Mês da fatura, "YYYY-MM". */
  mes: string;
  dataCompra: string;
  descricaoCompra: string;
  /**
   * "credito" é o valor que passa de uma fatura para a seguinte quando as devoluções são maiores que os gastos:
   * positivo na fatura de onde sai (ela fica em zero) e negativo na seguinte. Não tem categoria.
   */
  origem: "parcela" | "avista" | "credito";
  /** Só a parcela tem marca de paga; a compra à vista fica sempre `false`. */
  paga: boolean;
  cartaoId: number;
  categoriaId: number;
  /** Estorno ou reembolso no cartão: o valor vem negativo e abate a fatura. */
  devolucao?: boolean;
  /** No crédito: mês ("YYYY-MM") da fatura de onde ele saiu, na fatura seguinte, ou para onde vai, na de origem. */
  mesDoCredito?: string;
}

/** Categoria das linhas de crédito, que não são gasto de nenhuma categoria. */
export const SEM_CATEGORIA = -1;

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
 * e parcela no mês em que vence, paga ou não. A devolução no cartão entra negativa, pela mesma regra de fechamento da
 * compra, e o que ela passar da fatura vira crédito na seguinte do mesmo cartão (`levarCredito`). O total, o gráfico,
 * o limite e a aba usam esta mesma lista, para nunca discordarem. A API faz a mesma conta em `CalculoFatura`.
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
        valor: valorDaDespesa(transacao),
        mes: mes.format("YYYY-MM"),
        dataCompra: transacao.data,
        descricaoCompra: transacao.descricao,
        origem: "avista",
        paga: false,
        cartaoId,
        categoriaId: transacao.categoriaId,
        ...(transacao.devolucao ? { devolucao: true } : {}),
      },
    ];
  });

  const itens = [...parcelas, ...aVista];
  return [...itens, ...levarCredito(itens)];
}

const mesSeguinte = (mes: string) => dayjs(`${mes}-01`).add(1, "month").format("YYYY-MM");

/**
 * Linhas de crédito de cada cartão, do mês mais antigo ao mais novo: quando uma fatura fica negativa, uma linha
 * positiva a deixa em zero e uma negativa leva o mesmo valor à fatura seguinte, que pode ficar negativa também.
 * No último mês com lançamento no cartão, o crédito fica só como a linha positiva, à espera da próxima fatura.
 */
function levarCredito(itens: CompraDaFatura[]): CompraDaFatura[] {
  const porCartao = new Map<number, Map<string, { centavos: number; ultimaData: string }>>();
  for (const item of itens) {
    const meses = porCartao.get(item.cartaoId) ?? new Map<string, { centavos: number; ultimaData: string }>();
    const doMes = meses.get(item.mes) ?? { centavos: 0, ultimaData: "" };
    doMes.centavos += Math.round(item.valor * 100);
    if (item.dataCompra > doMes.ultimaData) doMes.ultimaData = item.dataCompra;
    meses.set(item.mes, doMes);
    porCartao.set(item.cartaoId, meses);
  }

  const creditos: CompraDaFatura[] = [];
  let id = -1;
  const linha = (cartaoId: number, mes: string, centavos: number, mesDoCredito: string, dataCompra: string): CompraDaFatura => ({
    id: id--,
    valor: centavos / 100,
    mes,
    // A data da última linha da fatura de origem: o crédito não conta no limite antes de existir.
    dataCompra,
    descricaoCompra: centavos > 0 ? "Crédito para a próxima fatura" : "Crédito da fatura anterior",
    origem: "credito",
    paga: false,
    cartaoId,
    categoriaId: SEM_CATEGORIA,
    mesDoCredito,
  });

  porCartao.forEach((meses, cartaoId) => {
    const chaves = [...meses.keys()].sort();
    const ultimo = chaves[chaves.length - 1];
    let credito = 0;
    let dataDoCredito = "";
    let mesDeOrigem = "";
    for (let mes = chaves[0]; mes <= ultimo; mes = mesSeguinte(mes)) {
      const doMes = meses.get(mes);
      if (credito > 0) creditos.push(linha(cartaoId, mes, -credito, mesDeOrigem, dataDoCredito));
      const saldo = (doMes?.centavos ?? 0) - credito;
      if (doMes && doMes.ultimaData > dataDoCredito) dataDoCredito = doMes.ultimaData;
      credito = 0;
      if (saldo < 0) {
        credito = -saldo;
        mesDeOrigem = mes;
        creditos.push(linha(cartaoId, mes, credito, mesSeguinte(mes), dataDoCredito));
      }
    }
  });
  return creditos;
}

/** As linhas da fatura sem as de crédito, que não são gasto de nenhuma categoria. */
export function semCredito(compras: CompraDaFatura[]): CompraDaFatura[] {
  return compras.filter((compra) => compra.origem !== "credito");
}

/** Quanto passa para a próxima fatura: as linhas de crédito positivas. Zero quando a fatura não fica negativa. */
export function creditoParaAProxima(compras: CompraDaFatura[]): number {
  return emCentavos(somarCompras(compras.filter((compra) => compra.origem === "credito" && compra.valor > 0)));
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

/** Fatura do mês de cada cartão; cartão sem compra nem crédito no mês fica de fora. */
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
        total: Math.max(0, emCentavos(somarCompras(doCartao))),
        // A linha de crédito não é uma compra.
        quantidade: doCartao.filter((compra) => compra.origem !== "credito").length,
        compras: doCartao,
        vencimento,
        pagamento: proximoDiaUtil(vencimento),
        situacao: situacaoDaFatura(doCartao, pagamentosDaFatura(pagamentos, cartao.id, mes)),
      };
    })
    .filter((fatura) => fatura.compras.length > 0);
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
    // Fatura que as devoluções zeraram não tem o que pagar e não vai para o calendário.
    .filter((pagamento) => pagamento.data.startsWith(mes) && pagamento.total > 0)
    .sort((a, b) => a.data.localeCompare(b.data));
}
