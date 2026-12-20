/** Opacidade de uma coluna: todas cheias sem mês escolhido; com mês escolhido, as outras ficam apagadas. */
export function opacidadeDoMes(chave: string, selecionado: string | null) {
  if (!selecionado) return 1;
  return chave === selecionado ? 1 : 0.4;
}
