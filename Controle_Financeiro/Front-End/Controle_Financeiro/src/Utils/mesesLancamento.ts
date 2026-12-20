import dayjs from "dayjs";

import type { TransacaoResponse } from "../Types/TransacaoResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import type { CartaoResponse } from "../Services/CartaoService";

export type TransacaoComCartao = TransacaoResponse & {
  cartaoId?: number | null;
  cartao?: { id: number; nome: string } | null;
};

type CartaoFechamento = Pick<CartaoResponse, "id"> & { diaFechamento?: number | null };

type CompraComParcelas = Pick<CompraParceladaResponse, "id"> & {
  parcelas?: Array<{ dataVencimento?: string | null }> | null;
};

const FORMATO_CHAVE = "YYYY-MM";

/**
 * Lê uma data da API usando só a parte "YYYY-MM-DD", para que um horário ou fuso
 * não empurre a data para o dia (e o mês) anterior.
 */
export function lerData(valor: string | null | undefined): dayjs.Dayjs | null {
  if (!valor) return null;

  const somenteData = /^\d{4}-\d{2}-\d{2}/.exec(valor)?.[0];

  const data = somenteData ? dayjs(somenteData) : dayjs(valor);

  return data.isValid() ? data : null;
}

export function cartaoIdDaTransacao(transacao: TransacaoComCartao): number | null {
  return transacao.cartaoId ?? transacao.cartao?.id ?? null;
}

/**
 * Data de competência de uma transação: para despesa no cartão, a data no mês da fatura
 * (compra depois do dia de fechamento vai para o mês seguinte); para o resto, a própria data.
 */
export function mesCompetenciaTransacao(transacao: TransacaoComCartao, cartoes: CartaoFechamento[]): dayjs.Dayjs | null {
  const data = lerData(transacao.data);

  if (!data) return null;

  const cartaoId = cartaoIdDaTransacao(transacao);

  if (transacao.tipo !== 2 || cartaoId == null) return data;

  const cartao = cartoes.find((c) => c.id === cartaoId);

  const diaFechamento = cartao?.diaFechamento ?? 31;

  return data.date() > diaFechamento ? data.add(1, "month") : data;
}

/**
 * Chaves "YYYY-MM" dos meses com algum lançamento: receita, despesa, investimento,
 * compra no cartão (pelo mês da fatura) ou parcela (pelo mês de vencimento).
 */
export function mesesComLancamento(
  transacoes: TransacaoComCartao[],
  comprasParceladas: CompraComParcelas[],
  cartoes: CartaoFechamento[],
): Set<string> {
  const meses = new Set<string>();

  transacoes.forEach((transacao) => {
    const competencia = mesCompetenciaTransacao(transacao, cartoes);

    if (competencia) meses.add(competencia.format(FORMATO_CHAVE));
  });

  comprasParceladas.forEach((compra) => {
    (compra.parcelas ?? []).forEach((parcela) => {
      const vencimento = lerData(parcela.dataVencimento);

      if (vencimento) meses.add(vencimento.format(FORMATO_CHAVE));
    });
  });

  return meses;
}

/** Mês corrente e anteriores sempre disponíveis; meses futuros só com lançamento. */
export function isMesDisponivel(chave: string, hoje: dayjs.Dayjs, meses: Set<string>): boolean {
  if (chave <= hoje.format(FORMATO_CHAVE)) return true;

  return meses.has(chave);
}

/** Existe algum mês com lançamento em ano posterior ao informado? */
export function temLancamentoAposAno(ano: number, meses: Set<string>): boolean {
  for (const chave of meses) {
    if (Number(chave.slice(0, 4)) > ano) return true;
  }

  return false;
}
