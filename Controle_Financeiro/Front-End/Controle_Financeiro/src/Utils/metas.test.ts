import { describe, expect, it } from "vitest";

import { ordenarMetas, progressoDaMeta } from "./metas";

const HOJE = "2026-12-24";
const progresso = (valor: number, guardado: number, prazo: string | null = null) => progressoDaMeta({ valor, guardado, prazo }, HOJE);

describe("progressoDaMeta", () => {
  it("com prazo, divide o que falta pelos meses, contando o atual e o do prazo", () => {
    expect(progresso(2000, 600, "2027-06-01")).toEqual({ concluida: false, prazoVencido: false, percentual: 30, falta: 1400, porMes: 200 });
    expect(progresso(2000, 600, "2026-12-01").porMes).toBe(1400);
  });

  it("arredonda o valor por mês para cima, para a soma não ficar abaixo da meta", () => {
    expect(progresso(100, 0, "2027-02-01").porMes).toBe(33.34);
    expect(progresso(0.3, 0.1, "2027-01-01")).toMatchObject({ falta: 0.2, porMes: 0.1 });
  });

  it("sem prazo não calcula valor por mês", () => {
    expect(progresso(6000, 4500)).toEqual({ concluida: false, prazoVencido: false, percentual: 75, falta: 1500, porMes: null });
  });

  it("com o prazo vencido mostra só quanto falta", () => {
    expect(progresso(2000, 600, "2026-11-01")).toMatchObject({ prazoVencido: true, falta: 1400, porMes: null });
  });

  it("concluída não pede mais nada, mesmo com prazo vencido ou valor a mais", () => {
    for (const guardado of [350, 500]) {
      expect(progresso(350, guardado, "2026-11-01")).toEqual({ concluida: true, prazoVencido: false, percentual: 100, falta: 0, porMes: null });
    }
  });

  it("não mostra 100% antes de concluir", () => {
    expect(progresso(1000, 999.99)).toMatchObject({ concluida: false, percentual: 99, falta: 0.01 });
  });
});

it("ordenarMetas deixa as concluídas no fim e mantém a ordem de criação", () => {
  const meta = (id: number, guardado: number) => ({ id, nome: `Meta ${id}`, valor: 100, guardado, prazo: null });

  expect(ordenarMetas([meta(1, 100), meta(3, 20), meta(2, 0)]).map((m) => m.id)).toEqual([2, 3, 1]);
});
