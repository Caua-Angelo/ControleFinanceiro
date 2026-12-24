// Uma barra por mês no gráfico de evolução: a altura é a receita e a parte de baixo, em vermelho,
// é o quanto dela foi gasto com despesas. Se a despesa passa da receita, a barra é toda vermelha.
/** Largura máxima, em px, da coluna de receita/despesa e da barra de investimento: as duas ficam iguais. */
export const LARGURA_MAXIMA_BARRA = 40;

export interface PartesDaBarra {
  /** Parte vermelha: o valor gasto com despesas. */
  gasto: number;
  /** Parte verde: o que sobrou da receita (nunca negativo). */
  sobra: number;
  /** Quanto da receita foi gasto, em %; null quando não houve receita no mês. */
  percentualGasto: number | null;
}

export function partesDaBarra(receita: number, despesa: number): PartesDaBarra {
  return {
    gasto: despesa,
    sobra: Math.max(receita - despesa, 0),
    percentualGasto: receita > 0 ? (despesa / receita) * 100 : null,
  };
}

/** O que sobrou da receita depois das despesas e dos investimentos, arredondado para centavos; negativo quando faltou. */
export function sobraDoMes(receita: number, despesa: number, investimento: number): number {
  // O "+ 0" troca -0 por 0, para não aparecer "-R$ 0,00".
  return Math.round((receita - despesa - investimento) * 100) / 100 + 0;
}
