export interface GastoDaCategoria {
  categoriaId: number;
  gasto: number;
  /** Parte do total de despesas, em % sem arredondar. */
  percentual: number;
}

/** Quanto do total foi para cada categoria, da maior para a menor. */
export function gastosPorCategoria(despesas: Array<{ categoriaId: number; valor: number }>): GastoDaCategoria[] {
  // Somar em centavos evita sobras de decimais, como 0,1 + 0,2.
  const centavosPorCategoria = new Map<number, number>();
  for (const { categoriaId, valor } of despesas) {
    centavosPorCategoria.set(categoriaId, (centavosPorCategoria.get(categoriaId) ?? 0) + Math.round(valor * 100));
  }

  const comGasto = [...centavosPorCategoria].filter(([, centavos]) => centavos > 0);
  const total = comGasto.reduce((soma, [, centavos]) => soma + centavos, 0);

  return comGasto
    .map(([categoriaId, centavos]) => ({ categoriaId, gasto: centavos / 100, percentual: (centavos / total) * 100 }))
    .sort((a, b) => b.gasto - a.gasto || a.categoriaId - b.categoriaId);
}
