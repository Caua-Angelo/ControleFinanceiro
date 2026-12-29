import dayjs from "dayjs";

import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { TipoTransacao } from "../Types/TipoTransacao";
import { grupoDoLancamento } from "../theme/coresDoTipo";
import { cartaoIdDaTransacao, lerData, type TransacaoComCartao } from "./mesesLancamento";
import { valorNaLista } from "./valorNosTotais";

/** Tipo da etiqueta no calendário: cada um tem a sua cor. A devolução é o dinheiro de uma despesa que voltou. */
export type TipoEtiqueta = "entrada" | "saida" | "investimento" | "cartao" | "devolucao";

/** Filtro dos chips do calendário. A devolução não tem chip: aparece com as despesas e, se for no cartão, com o cartão. */
export type FiltroCalendario = "todos" | Exclude<TipoEtiqueta, "devolucao">;

export interface LancamentoDoDia {
  /** Chave única (transações e compras parceladas podem ter o mesmo id). */
  chave: string;
  descricao: string;
  valor: number;
  tipo: TipoEtiqueta;
  /** "YYYY-MM-DD" */
  data: string;
  /** Despesa que pode receber uma devolução ("Registrar devolução"). */
  podeDevolver?: boolean;
  /** Devolução que caiu num cartão. */
  noCartao?: boolean;
}

export const chaveDaTransacao = (id: number) => `t-${id}`;
export const chaveDaCompra = (id: number) => `p-${id}`;

interface CompraDoCalendario {
  id: number;
  descricao: string;
  valorTotal: number;
  quantidadeParcelas: number;
  dataCompra: string;
}

/**
 * Semanas do mês ("YYYY-MM") começando no domingo. Cada semana tem 7 posições:
 * a data "YYYY-MM-DD" do dia ou null quando a posição é de outro mês.
 */
export function semanasDoMes(chaveMes: string): (string | null)[][] {
  const inicio = dayjs(`${chaveMes}-01`);
  const totalDias = inicio.daysInMonth();
  const posicoes: (string | null)[] = Array.from({ length: inicio.day() }, () => null);

  for (let dia = 1; dia <= totalDias; dia++) posicoes.push(inicio.date(dia).format("YYYY-MM-DD"));
  while (posicoes.length % 7 !== 0) posicoes.push(null);

  const semanas: (string | null)[][] = [];
  for (let i = 0; i < posicoes.length; i += 7) semanas.push(posicoes.slice(i, i + 7));
  return semanas;
}

/** Tipo da etiqueta de uma transação: investimento segue a mesma regra das cores do Resumo. */
export function tipoDaEtiqueta(transacao: TransacaoComCartao): TipoEtiqueta {
  const grupo = grupoDoLancamento(transacao.tipo, transacao.finalidadeCategoria);
  if (grupo === "investimento") return "investimento";
  if (grupo === "receita") return "entrada";
  return cartaoIdDaTransacao(transacao) != null ? "cartao" : "saida";
}

/**
 * Lançamentos do mês pela data em que aconteceram: transações pelo dia da transação e
 * compras parceladas pelo dia da compra (como compra no cartão, com o valor total).
 */
export function lancamentosDoMes(
  transacoes: TransacaoResponse[],
  compras: CompraDoCalendario[],
  chaveMes: string,
): LancamentoDoDia[] {
  const itens: LancamentoDoDia[] = [];

  transacoes.forEach((transacao) => {
    const data = lerData(transacao.data);
    if (!data || data.format("YYYY-MM") !== chaveMes) return;
    // Venda com custo calculado mostra o lucro, ou o prejuízo como saída.
    const valor = valorNaLista(transacao);
    const tipo = transacao.devolucao ? "devolucao" : valor < 0 ? "saida" : tipoDaEtiqueta(transacao);
    itens.push({
      chave: chaveDaTransacao(transacao.id),
      descricao: transacao.descricao,
      valor,
      tipo,
      data: data.format("YYYY-MM-DD"),
      ...((tipo === "saida" || tipo === "cartao") && transacao.tipo === TipoTransacao.Despesa && { podeDevolver: true }),
      ...(tipo === "devolucao" && cartaoIdDaTransacao(transacao as TransacaoComCartao) != null && { noCartao: true }),
    });
  });

  compras.forEach((compra) => {
    const data = lerData(compra.dataCompra);
    if (!data || data.format("YYYY-MM") !== chaveMes) return;
    itens.push({
      chave: chaveDaCompra(compra.id),
      descricao: compra.quantidadeParcelas > 1 ? `${compra.descricao} (${compra.quantidadeParcelas}x)` : compra.descricao,
      valor: Number(compra.valorTotal) || 0,
      tipo: "cartao",
      data: data.format("YYYY-MM-DD"),
    });
  });

  return itens.sort((a, b) => a.data.localeCompare(b.data));
}

export function filtrarLancamentos(lancamentos: LancamentoDoDia[], filtro: FiltroCalendario): LancamentoDoDia[] {
  if (filtro === "todos") return lancamentos;
  return lancamentos.filter(
    (item) => item.tipo === filtro || (item.tipo === "devolucao" && (filtro === "saida" || (filtro === "cartao" && Boolean(item.noCartao)))),
  );
}

/** Itens agrupados pela data "YYYY-MM-DD", na ordem em que vieram. */
export function agruparPorDia<T extends { data: string }>(itens: T[]): Map<string, T[]> {
  const mapa = new Map<string, T[]>();
  itens.forEach((item) => {
    const lista = mapa.get(item.data) ?? [];
    lista.push(item);
    mapa.set(item.data, lista);
  });
  return mapa;
}

/** No quadrinho do dia cabem `maximo` etiquetas: as faturas a pagar primeiro, depois os lançamentos de maior valor, entrada ou saída; o resto vira "+N". */
export function etiquetasDoDia<P>(lancamentos: LancamentoDoDia[], pagamentos: P[] = [], maximo = 2) {
  const faturas = pagamentos.slice(0, maximo);
  return {
    faturas,
    visiveis: [...lancamentos].sort((a, b) => Math.abs(b.valor) - Math.abs(a.valor)).slice(0, maximo - faturas.length),
    restantes: Math.max(pagamentos.length + lancamentos.length - maximo, 0),
  };
}

/** Sinal de cada tipo: entrada e devolução somam. Compra no cartão fica sem sinal, porque o dinheiro só sai ao pagar a fatura. */
export function sinalDoTipo(tipo: TipoEtiqueta) {
  if (tipo === "cartao") return "";
  return tipo === "entrada" || tipo === "devolucao" ? "+" : "−";
}

/** Valor curto da etiqueta: "+6.200", "−95,50" ou, no cartão, "350" (centavos só quando há); escondido, "+••••". */
export function valorCurto(item: Pick<LancamentoDoDia, "valor" | "tipo">, { oculto = false }: { oculto?: boolean } = {}) {
  if (oculto) return `${sinalDoTipo(item.tipo)}••••`;
  const valor = Math.abs(item.valor);
  const casas = Number.isInteger(valor) ? 0 : 2;
  return `${sinalDoTipo(item.tipo)}${valor.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })}`;
}
