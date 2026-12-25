import { expect, it } from "vitest";

import { iniciais } from "./iniciais";

it.each([
  ["Ana Maria Souza", "AS"],
  ["  érica   lima ", "ÉL"],
  ["Cauã", "C"],
  ["", ""],
])("de %j saem as iniciais %j", (nome, esperado) => {
  expect(iniciais(nome)).toBe(esperado);
});
