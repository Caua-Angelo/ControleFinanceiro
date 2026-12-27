import { describe, expect, it } from "vitest";
import { lerValor } from "./lerValor";

describe("lerValor", () => {
  it.each([
    ["800", 800],
    ["800,50", 800.5],
    ["800.50", 800.5],
    ["1.800", 1800],
    ["1.800,50", 1800.5],
    ["1.234.567,89", 1234567.89],
    [" 90 ", 90],
    ["", null],
    ["0", null],
    ["-5", null],
    ["abc", null],
    ["1,2,3", null],
  ])("%j vira %j", (texto, esperado) => expect(lerValor(texto)).toBe(esperado));
});
