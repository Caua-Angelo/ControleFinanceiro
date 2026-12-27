import { describe, expect, it } from "vitest";

import { posicionarRotulos, type PontoDaCurva } from "./rotulosDasCurvas";

const ponto = (mes: number, y: number, texto = "1.000", destaque = true): PontoDaCurva => ({ mes, y, texto, destaque });

describe("posicionarRotulos", () => {
  it("deixa o número logo em cima do ponto, mesmo com a outra curva passando perto", () => {
    expect(posicionarRotulos([ponto(3, 224, "0"), ponto(3, 200, "520", false)], 6)[0]).toEqual({ subir: 0, fixo: true });
  });

  it("empilha os números de dois pontos próximos do mesmo mês, na ordem dos pontos", () => {
    const [deCima, deBaixo] = posicionarRotulos([ponto(5, 100), ponto(5, 110)], 6);
    const base = (y: number, subir: number) => y - 10 - subir;

    expect(base(110, deBaixo.subir)).toBeLessThanOrEqual(100 - 9);
    expect(base(100, deCima.subir)).toBeLessThanOrEqual(base(110, deBaixo.subir) - 20);
    expect([deCima.fixo, deBaixo.fixo]).toEqual([true, true]);
  });

  it("sobe o número que bateria no do mês vizinho", () => {
    const [penultimo, ultimo] = posicionarRotulos([ponto(10, 86), ponto(11, 85)], 12);

    expect(ultimo).toEqual({ subir: 0, fixo: true });
    expect(penultimo.fixo).toBe(true);
    expect(penultimo.subir).toBeGreaterThan(0);
  });

  it("com espaço entre os meses, não mexe nos vizinhos", () => {
    expect(posicionarRotulos([ponto(4, 60), ponto(5, 85)], 6).map(({ subir }) => subir)).toEqual([0, 0]);
  });

  it("sem lugar para todos, mantém o último mês e deixa o outro para o mouse", () => {
    const [penultimo, ...ultimos] = posicionarRotulos([ponto(10, 85), ponto(11, 60), ponto(11, 100)], 12);

    expect(ultimos.every(({ fixo }) => fixo)).toBe(true);
    expect(penultimo.fixo).toBe(false);
  });

  it("os números do mouse não ficam em cima do que já está escrito no mês", () => {
    const [fixo, doMouse] = posicionarRotulos([ponto(2, 100), ponto(2, 95, "1.100", false)], 6);

    expect(fixo).toEqual({ subir: 0, fixo: true });
    expect(doMouse.fixo).toBe(false);
    expect(95 - 10 - doMouse.subir).toBeLessThanOrEqual(100 - 10 - 20);
  });
});
