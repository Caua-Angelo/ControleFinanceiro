import { expect, it } from "vitest";
import { sobreposicoes, type Caixa } from "./sobreposicao";

const caixa = (tipo: Caixa["tipo"], texto: string, esquerda: number, topo: number): Caixa => ({ tipo, texto, esquerda, direita: esquerda + 30, topo, base: topo + 20 });

it("acusa um número em cima de um mês, de outro número ou de um ponto", () => {
  const numero = caixa("numero", "224", 100, 100);

  expect(sobreposicoes([numero, caixa("mes", "ago", 102, 110)])).toEqual(['numero "224" e mes "ago"']);
  expect(sobreposicoes([numero, caixa("numero", "0", 120, 95)])).toEqual(['numero "224" e numero "0"']);
  expect(sobreposicoes([numero, caixa("ponto", "bolinha", 90, 115)])).toEqual(['numero "224" e ponto "bolinha"']);
});

it("acusa um mês em cima de outro mês", () => {
  expect(sobreposicoes([caixa("mes", "ago", 100, 100), caixa("mes", "set", 120, 100)])).toEqual(['mes "ago" e mes "set"']);
});

it("aceita vizinhos que só encostam e ponto perto do mês", () => {
  expect(sobreposicoes([caixa("numero", "224", 100, 100), caixa("mes", "ago", 100, 119), caixa("numero", "0", 129, 100)])).toEqual([]);
  expect(sobreposicoes([caixa("ponto", "bolinha", 100, 100), caixa("mes", "ago", 100, 105)])).toEqual([]);
});
