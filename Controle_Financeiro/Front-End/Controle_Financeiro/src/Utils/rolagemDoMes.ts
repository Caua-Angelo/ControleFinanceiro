/**
 * Posição da rolagem horizontal do gráfico para o mês escolhido ficar no meio da área visível.
 * Sem mês escolhido no gráfico (índice negativo), vai para o fim, nos meses mais recentes.
 */
export function rolagemDoMes(indice: number, quantidade: number, larguraTotal: number, larguraVisivel: number): number {
  const maximo = Math.max(larguraTotal - larguraVisivel, 0);
  if (indice < 0 || quantidade <= 0) return maximo;

  const larguraMes = larguraTotal / quantidade;
  const centroDoMes = larguraMes * indice + larguraMes / 2;
  return Math.min(Math.max(centroDoMes - larguraVisivel / 2, 0), maximo);
}
