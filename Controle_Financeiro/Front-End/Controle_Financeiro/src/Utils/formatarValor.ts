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

/** Porcentagem inteira: "62%"; escondida, "••%". */
export function formatarPercentual(valor: number, { oculto = false }: OpcoesOcultar = {}) {
  if (oculto) return PERCENTUAL_OCULTO;
  return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%`;
}
