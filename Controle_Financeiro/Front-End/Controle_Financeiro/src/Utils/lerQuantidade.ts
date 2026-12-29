/** Aviso para a quantidade que `lerQuantidade` não aceita. */
export const QUANTIDADE_INVALIDA = "Escreva a quantidade assim: 10 ou 0,5, com até 8 casas.";

/**
 * Quantidade digitada: "10", "1.500", "0,5" ou "0.00012345". Com vírgula, os pontos são de milhar. Sem vírgula,
 * um ponto seguido de 3 dígitos é de milhar ("1.500"), e outro ponto é a vírgula ("0.5"). `null` quando não é
 * um número maior que zero com até 8 casas.
 */
export function lerQuantidade(texto: string): number | null {
  const limpo = texto.trim().replaceAll(" ", "");
  if (limpo === "") return null;
  let normal: string;
  if (limpo.includes(",")) normal = limpo.replaceAll(".", "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) normal = limpo.replaceAll(".", "");
  else normal = limpo;
  if (!/^\d+(\.\d{1,8})?$/.test(normal)) return null;
  const numero = Number(normal);
  return Number.isFinite(numero) && numero > 0 && numero < 1e12 ? numero : null;
}

/** Quantidade para o campo, no formato brasileiro: 0,5 vira "0,5". */
export const quantidadeParaCampo = (quantidade: number | null | undefined) =>
  quantidade == null ? "" : quantidade.toLocaleString("pt-BR", { maximumFractionDigits: 8, useGrouping: false });
