import { expect, it } from "vitest";

import { valoresQueCabem } from "./valoresQueCabem";

const doze = Array.from({ length: 12 }, () => "2.273");

it("mostra todos quando cabem, ou quando a largura ainda não é conhecida", () => {
  expect(valoresQueCabem(doze, 600, 11)).not.toContain(false);
  expect(valoresQueCabem(doze, 0, 11)).not.toContain(false);
});

it("sem espaço, pula meses mas nunca o marcado", () => {
  // 36px por valor e 25px por mês: aparece um sim, um não.
  expect(valoresQueCabem(doze, 300, 11)).toEqual(doze.map((_, i) => i % 2 === 1));
  expect(valoresQueCabem(doze, 300, 4)).toEqual(doze.map((_, i) => i % 2 === 0));
});

it("com valores maiores, pula mais meses", () => {
  expect(valoresQueCabem(["1.234.567", "10", "10", "10"], 90, 3)).toEqual([true, false, false, true]);
});
