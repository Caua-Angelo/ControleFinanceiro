import { beforeEach, describe, expect, it, vi } from "vitest";

import { guardarDesmarcados, lerDesmarcados } from "./gastosDesmarcados";

beforeEach(() => localStorage.clear());

describe("gastosDesmarcados", () => {
  it("lembra as marcas da conta e não as usa em outra", () => {
    guardarDesmarcados(1, new Set(["t-1", "p-2"]));

    expect([...lerDesmarcados(1)]).toEqual(["t-1", "p-2"]);
    expect(lerDesmarcados(2).size).toBe(0);
  });

  it.each(["{", "null", '{"a":1}', "[1,null]"])("ignora o valor inválido %s", (valor) => {
    localStorage.setItem("imposto-desmarcados-1", valor);
    expect(lerDesmarcados(1).size).toBe(0);
  });

  it("sem localStorage, não quebra", () => {
    const falha = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("cheio");
    });
    expect(() => guardarDesmarcados(1, new Set(["t-1"]))).not.toThrow();
    falha.mockRestore();
  });
});
