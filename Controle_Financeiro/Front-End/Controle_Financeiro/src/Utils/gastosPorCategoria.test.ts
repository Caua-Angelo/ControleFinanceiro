import { describe, expect, it } from "vitest";

import { gastosPorCategoria } from "./gastosPorCategoria";

describe("gastosPorCategoria", () => {
  it("soma por categoria e calcula a parte de cada uma, da maior para a menor", () => {
    const gastos = gastosPorCategoria([
      { categoriaId: 1, valor: 100 },
      { categoriaId: 2, valor: 750 },
      { categoriaId: 1, valor: 150 },
    ]);

    expect(gastos).toEqual([
      { categoriaId: 2, gasto: 750, percentual: 75 },
      { categoriaId: 1, gasto: 250, percentual: 25 },
    ]);
  });

  it("soma decimais em centavos exatos", () => {
    const [gasto] = gastosPorCategoria([
      { categoriaId: 1, valor: 0.1 },
      { categoriaId: 1, valor: 0.2 },
    ]);

    expect(gasto).toEqual({ categoriaId: 1, gasto: 0.3, percentual: 100 });
  });

  it("deixa de fora categoria sem gasto e devolve lista vazia sem despesas", () => {
    expect(gastosPorCategoria([{ categoriaId: 1, valor: 0 }])).toEqual([]);
    expect(gastosPorCategoria([])).toEqual([]);
  });
});
