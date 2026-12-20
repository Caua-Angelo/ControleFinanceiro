interface AreaDoGrafico {
  /** Posição horizontal do clique na tela (clientX). */
  clienteX: number;
  /** Retângulo do gráfico na tela. */
  esquerda: number;
  largura: number;
  /** Espaço à esquerda das colunas (margem + eixo de valores) e à direita (margem). */
  inicioColunas: number;
  fimColunas: number;
  quantidade: number;
}

/**
 * Índice da coluna (mês) sob o clique, calculado pela posição do mouse.
 * Não depende do mês que o Recharts marcou ao passar o mouse, que pode estar atrasado num toque ou clique rápido.
 * Devolve null fora da área das colunas.
 */
export function colunaClicada({ clienteX, esquerda, largura, inicioColunas, fimColunas, quantidade }: AreaDoGrafico): number | null {
  const larguraColunas = largura - inicioColunas - fimColunas;
  if (larguraColunas <= 0 || quantidade <= 0) return null;

  const x = clienteX - esquerda - inicioColunas;
  if (x < 0 || x >= larguraColunas) return null;

  return Math.floor((x / larguraColunas) * quantidade);
}
