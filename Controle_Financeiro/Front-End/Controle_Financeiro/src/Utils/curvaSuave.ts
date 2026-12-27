/** Curva que passa por todos os valores sem inventar picos nem descer abaixo do menor vizinho. Aceita posição quebrada. */
export function curvaSuave(valores: number[]): (posicao: number) => number {
  const ultima = valores.length - 1;
  const saltos = valores.slice(1).map((valor, i) => valor - valores[i]);
  // Nos picos e vales a inclinação é zero; no resto, a média harmônica dos dois saltos vizinhos.
  const inclinacoes = valores.map((_, i) => {
    const [antes, depois] = [saltos[i - 1] ?? 0, saltos[i] ?? 0];
    return antes * depois <= 0 ? 0 : (2 * antes * depois) / (antes + depois);
  });

  return (posicao) => {
    if (posicao <= 0) return valores[0];
    if (posicao >= ultima) return valores[ultima];
    const i = Math.floor(posicao);
    const t = posicao - i;
    return (
      valores[i] * (1 + 2 * t) * (1 - t) ** 2 +
      inclinacoes[i] * t * (1 - t) ** 2 +
      valores[i + 1] * t ** 2 * (3 - 2 * t) +
      inclinacoes[i + 1] * t ** 2 * (t - 1)
    );
  };
}
