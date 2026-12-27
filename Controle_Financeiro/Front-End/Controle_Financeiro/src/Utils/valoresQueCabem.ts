/** Largura de um caractere no tamanho dos valores da linha (11px, em negrito), em média. */
const POR_CARACTERE = 6;
const ESPACO = 6;

/**
 * Quais valores aparecem em cima da linha sem encostar um no outro: o do mês `marcado` sempre, e os outros de tantos em
 * tantos meses a partir dele. Sem largura conhecida (0), aparecem todos.
 */
export function valoresQueCabem(textos: string[], largura: number, marcado: number): boolean[] {
  const maior = Math.max(0, ...textos.map((texto) => texto.length)) * POR_CARACTERE + ESPACO;
  const passo = largura > 0 ? Math.max(1, Math.ceil((maior * textos.length) / largura)) : 1;
  return textos.map((_, i) => (i - marcado) % passo === 0);
}
