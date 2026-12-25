import { describe, expect, it } from "vitest";

import type { Meta } from "../Services/MetaService";
import { calcularMetas, opcoesDeOrdem, progressoDaMeta, separarMetas } from "./metas";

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

const meta = (id: number, valor: number, dados: Partial<Meta> = {}): Meta => ({
  id,
  nome: `Meta ${id}`,
  valor,
  guardado: 0,
  prazo: null,
  desde: "2026-10-01",
  ...dados,
});

/** Total guardado de cada meta, com a sobra de cada mês informada em `sobras`. Hoje é dezembro de 2026. */
function calcular(metas: Meta[], sobras: Record<string, number>) {
  const { metas: calculadas, sobra } = calcularMetas(metas, (mes) => sobras[mes] ?? 0, "2026-12");
  return { guardado: calculadas.map((m) => m.guardado), previsto: calculadas.map((m) => m.previsto), sobra };
}

describe("calcularMetas", () => {
  it("soma a sobra dos meses fechados e deixa o mês atual só como previsão, passando o resto para a próxima", () => {
    expect(calcular([meta(1, 1500), meta(2, 2000)], { "2026-10": 640, "2026-11": 710, "2026-12": 480 })).toEqual({
      guardado: [1350, 0],
      previsto: [150, 330],
      sobra: { mesPassado: 710, mesAtual: 480 },
    });
  });

  it("começa do que já estava guardado e segue a ordem recebida, não a de criação", () => {
    expect(calcular([meta(2, 500, { guardado: 300 }), meta(1, 1000, { guardado: 50 })], { "2026-11": 250 }).guardado).toEqual([500, 100]);
  });

  it("não conta os meses antes da meta, nem para somar nem para tirar", () => {
    const nova = meta(1, 1000, { desde: "2026-12-01", guardado: 100 });
    expect(calcular([nova], { "2026-11": 700, "2026-12": 80 })).toEqual({ guardado: [100], previsto: [80], sobra: { mesPassado: null, mesAtual: 80 } });
    expect(calcular([meta(2, 500), nova], { "2026-11": -700 }).guardado).toEqual([0, 100]);
    expect(calcular([meta(2, 500), nova], { "2026-11": 700 }).guardado).toEqual([500, 100]);
  });

  it("mês no vermelho tira da última para a primeira, até zero, sem deixar dívida para o mês seguinte", () => {
    const metas = [meta(1, 1000, { guardado: 300 }), meta(2, 1000, { guardado: 100 })];
    expect(calcular(metas, { "2026-11": -150 }).guardado).toEqual([250, 0]);
    expect(calcular(metas, { "2026-10": -900, "2026-11": 40 }).guardado).toEqual([40, 0]);
    expect(calcular(metas, { "2026-12": -150 })).toMatchObject({ guardado: [300, 100], previsto: [-50, -100] });
  });

  it("o que passa de todas as metas cobre os meses negativos antes delas", () => {
    expect(calcular([meta(1, 100)], { "2026-10": 500, "2026-11": -300 }).guardado).toEqual([100]);
    expect(calcular([meta(1, 100)], { "2026-10": 500, "2026-11": -450 }).guardado).toEqual([50]);
  });

  it("um valor já guardado maior que a meta não diminui com a sobra", () => {
    expect(calcular([meta(1, 100, { guardado: 150 }), meta(2, 100)], { "2026-11": 30 }).guardado).toEqual([150, 30]);
  });

  it("soma centavos sem sobrar fração e atravessa o ano", () => {
    const { metas } = calcularMetas([meta(1, 1000)], () => 0.1, "2027-01");
    expect(metas[0]).toMatchObject({ guardado: 0.3, previsto: 0.1, inicial: 0 });
  });

  it("enquanto a API antiga não manda o mês de início, conta só o mês atual", () => {
    const antiga = { ...meta(1, 100), desde: undefined } as unknown as Meta;
    expect(calcular([antiga], { "2026-11": 50, "2026-12": 20 })).toMatchObject({ guardado: [0], previsto: [20] });
  });

  it("sem metas não quebra", () => {
    expect(calcular([], { "2026-12": 20 }).guardado).toEqual([]);
  });
});

describe("ordem das metas", () => {
  // A 1 está concluída e a 3 fica entre as abertas 2 e 4.
  const { metas } = calcularMetas([meta(1, 10, { guardado: 10 }), meta(2, 100), meta(3, 10, { guardado: 10 }), meta(4, 100)], () => 0, "2026-12");

  it("separa as concluídas e mantém a ordem", () => {
    const { abertas, concluidas } = separarMetas(metas);
    expect(abertas.map((m) => m.id)).toEqual([2, 4]);
    expect(concluidas.map((m) => m.id)).toEqual([1, 3]);
  });

  it("os lugares são entre as abertas, com a posição contada entre todas", () => {
    expect(opcoesDeOrdem(metas, null)).toEqual([
      { posicao: 2, rotulo: "1º, antes de Meta 2" },
      { posicao: 3, rotulo: "2º, depois de Meta 2" },
      { posicao: 5, rotulo: "3º, depois de Meta 4" },
    ]);
    // Sem a própria 4, sobram 1, 2 e 3.
    expect(opcoesDeOrdem(metas, 4).map((o) => o.posicao)).toEqual([2, 3]);
  });

  it("sem outra meta aberta não há ordem para escolher", () => {
    expect(opcoesDeOrdem(metas.slice(0, 2), 2)).toEqual([]);
  });
});
