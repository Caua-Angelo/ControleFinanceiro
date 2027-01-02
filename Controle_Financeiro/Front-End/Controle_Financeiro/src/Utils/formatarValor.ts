import { moedaAtual, simboloDaMoeda, type Moeda } from "./moeda";

export const PERCENTUAL_OCULTO = "••%";

export interface OpcoesOcultar {
  /** Com `true`, troca o número pelo texto oculto. */
  oculto?: boolean;
  /** Sem ela, vale a moeda da conta. O Imposto de Renda passa sempre o real. */
  moeda?: Moeda;
}

/** Texto que substitui um valor em dinheiro quando os valores estão escondidos: "R$ ••••", "US$ ••••". */
export const valorOculto = (moeda: Moeda = moedaAtual()) => `${simboloDaMoeda(moeda)} ••••`;

/** O sinal de menos do site é "−", da largura do "+", e não o hífen que o navegador escreve. */
export const comSinalDeMenos = (texto: string) => texto.replace("-", "−");

export function formatarValor(valor: number, { oculto = false, moeda = moedaAtual() }: OpcoesOcultar = {}) {
  if (oculto) return valorOculto(moeda);
  return comSinalDeMenos(valor.toLocaleString("pt-BR", { style: "currency", currency: moeda }));
}

/** Com centavos; de um bilhão em diante, "R$ 1,25 bi", para caber em espaço apertado. */
export function formatarValorCurto(valor: number, { oculto = false, moeda = moedaAtual() }: OpcoesOcultar = {}) {
  if (oculto || valor < 1_000_000_000) return formatarValor(valor, { oculto, moeda });
  return valor.toLocaleString("pt-BR", { style: "currency", currency: moeda, notation: "compact", maximumFractionDigits: 2 });
}

/** Porcentagem inteira, "62%", ou com até `casas` decimais; escondida, "••%". */
export function formatarPercentual(valor: number, { oculto = false, casas = 0 }: OpcoesOcultar & { casas?: number } = {}) {
  if (oculto) return PERCENTUAL_OCULTO;
  return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: casas })}%`;
}

/** Parte de um total: a que não chega a 1% aparece como "<1%", e não como zero. */
export const formatarParte = (percentual: number, { oculto = false }: OpcoesOcultar = {}) => (percentual < 1 && !oculto ? "<1%" : formatarPercentual(percentual, { oculto }));
