import { describe, expect, it } from "vitest";
import { colunaClicada } from "./colunaClicada";

describe("colunaClicada", () => {
  // Gráfico de 800px na tela a partir de x=100, sem eixo, 10px de margem à direita: 10 colunas de 79px.
  const area = { esquerda: 100, largura: 800, inicioColunas: 0, fimColunas: 10, quantidade: 10 };

  it("acha a coluna pela posição do clique", () => {
    expect(colunaClicada({ ...area, clienteX: 100 })).toBe(0);
    expect(colunaClicada({ ...area, clienteX: 100 + 79 * 4 + 10 })).toBe(4);
    expect(colunaClicada({ ...area, clienteX: 100 + 789 })).toBe(9);
  });

  it("desconta o eixo de valores à esquerda", () => {
    expect(colunaClicada({ ...area, inicioColunas: 66, clienteX: 100 + 66 + 1 })).toBe(0);
    expect(colunaClicada({ ...area, inicioColunas: 66, clienteX: 100 + 30 })).toBeNull();
  });

  it("ignora clique fora das colunas ou gráfico sem largura", () => {
    expect(colunaClicada({ ...area, clienteX: 100 + 795 })).toBeNull();
    expect(colunaClicada({ ...area, largura: 0, clienteX: 100 })).toBeNull();
  });
});
