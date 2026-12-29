import { describe, expect, it } from "vitest";

import { lerQuantidade, quantidadeParaCampo } from "./lerQuantidade";

describe("lerQuantidade", () => {
  it.each([
    ["10", 10],
    ["0,5", 0.5],
    ["0.5", 0.5],
    ["1.500", 1500],
    ["1.500,25", 1500.25],
    ["0,00012345", 0.00012345],
    [" 3 ", 3],
  ])("lê %s", (texto, esperado) => {
    expect(lerQuantidade(texto)).toBe(esperado);
  });

  it.each(["", "0", "-1", "abc", "1,2,3", "0,000000001"])("recusa %j", (texto) => {
    expect(lerQuantidade(texto)).toBeNull();
  });

  it("escreve a quantidade com vírgula para o campo", () => {
    expect(quantidadeParaCampo(0.5)).toBe("0,5");
    expect(quantidadeParaCampo(1500)).toBe("1500");
    expect(quantidadeParaCampo(null)).toBe("");
  });
});
