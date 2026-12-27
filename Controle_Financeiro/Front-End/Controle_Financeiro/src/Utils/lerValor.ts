/** Aviso para o valor que `lerValor` não aceita. */
export const VALOR_INVALIDO = "Escreva o valor assim: 1.200,00";

/** Valor em reais digitado pela pessoa. Lê "1.800,50", "1800,50", "1800.50" e "1.800"; `null` quando não é um valor maior que zero. */
export function lerValor(texto: string): number | null {
  const limpo = texto.trim();
  const comMilhar = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(limpo);
  const numero = Number((comMilhar ? limpo.replaceAll(".", "") : limpo).replace(",", "."));
  return limpo !== "" && Number.isFinite(numero) && numero > 0 ? numero : null;
}
