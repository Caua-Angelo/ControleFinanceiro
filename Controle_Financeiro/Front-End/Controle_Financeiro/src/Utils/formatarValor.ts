/** Texto que substitui um valor em dinheiro quando os valores estão escondidos. */
export const VALOR_OCULTO = "R$ ••••";
export const PERCENTUAL_OCULTO = "••%";

export interface OpcoesOcultar {
  /** Com `true`, troca o número pelo texto oculto. */
  oculto?: boolean;
}

export function formatarValor(valor: number, { oculto = false }: OpcoesOcultar = {}) {
  if (oculto) return VALOR_OCULTO;
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/** Com centavos; de um bilhão em diante, "R$ 1,25 bi", para caber em espaço apertado. */
export function formatarValorCurto(valor: number, { oculto = false }: OpcoesOcultar = {}) {
  if (oculto || valor < 1_000_000_000) return formatarValor(valor, { oculto });
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 2 });
}

/** Porcentagem inteira, "62%", ou com até `casas` decimais; escondida, "••%". */
export function formatarPercentual(valor: number, { oculto = false, casas = 0 }: OpcoesOcultar & { casas?: number } = {}) {
  if (oculto) return PERCENTUAL_OCULTO;
  return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: casas })}%`;
}

/** Parte de um total: a que não chega a 1% aparece como "<1%", e não como zero. */
export const formatarParte = (percentual: number, { oculto = false }: OpcoesOcultar = {}) => (percentual < 1 && !oculto ? "<1%" : formatarPercentual(percentual, { oculto }));
