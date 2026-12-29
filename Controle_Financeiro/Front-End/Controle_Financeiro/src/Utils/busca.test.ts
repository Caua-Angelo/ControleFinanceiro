import { describe, expect, it } from "vitest";

import { criarBusca } from "./busca";

const acha = (texto: string, descricao: string, ...valores: number[]) => criarBusca(texto)(descricao, valores);

describe("criarBusca: descrição", () => {
  it("ignora maiúsculas, acentos e a ordem das palavras", () => {
    expect(acha("petr4", "PETR4")).toBe(true);
    expect(acha("joao farmacia", "Farmácia São João")).toBe(true);
    expect(acha("SÃO", "Farmacia Sao Joao")).toBe(true);
  });

  it("exige todas as palavras", () => {
    expect(acha("farmacia centro", "Farmácia São João")).toBe(false);
  });

  it("acha um número que está na descrição", () => {
    expect(acha("99", "Uber 99", 12)).toBe(true);
  });
});

describe("criarBusca: valor", () => {
  it.each(["45,90", "45.90", "R$ 45,90", "r$45,90", " 45,90 ", "US$ 45,90", "€45,90", "£ 45,90"])("%s acha só 45,90", (texto) => {
    expect(acha(texto, "Mercado", 45.9)).toBe(true);
    expect(acha(texto, "Mercado", 45)).toBe(false);
    expect(acha(texto, "Mercado", 145.9)).toBe(false);
  });

  it("sem centavos, acha qualquer centavo daquele valor", () => {
    expect(acha("45", "Mercado", 45)).toBe(true);
    expect(acha("45", "Mercado", 45.9)).toBe(true);
    expect(acha("45", "Mercado", 450)).toBe(false);
  });

  it.each(["1.234,56", "1234,56", "1.234", "1234"])("%s acha 1.234,56", (texto) => {
    expect(acha(texto, "Notebook", 1234.56)).toBe(true);
    expect(acha(texto, "Notebook", 1.23)).toBe(false);
  });

  it("basta um dos valores combinar", () => {
    expect(acha("150,00", "Notebook", 300, 150)).toBe(true);
  });

  it("texto que não é valor não olha os valores", () => {
    expect(acha("45 reais", "Mercado", 45)).toBe(false);
  });
});
