import { describe, expect, it } from "vitest";

import { mesesFinais, resumoDaRepeticao } from "./recorrencia";

const HOJE = "2026-12-23";

describe("resumoDaRepeticao", () => {
  it.each([
    ["", null, "Escolha a data: a transação se repete nesse dia, todo mês."],
    ["2027-01-10", null, "Entra sozinha todo dia 10, a partir de 10/01/2027."],
    ["2026-12-10", null, "Entra sozinha todo dia 10. A de 10/12 entra agora."],
    ["2026-10-10", null, "Entra sozinha todo dia 10. As 3 que já passaram, de 10/10/2026 a 10/12/2026, entram agora."],
    ["2026-10-24", null, "Entra sozinha todo dia 24. As 2 que já passaram, de 24/10/2026 a 24/11/2026, entram agora."],
    ["2026-10-10", "2026-11-01", "Entra sozinha todo dia 10. As 2 que já passaram, de 10/10/2026 a 10/11/2026, entram agora."],
    ["2026-08-31", null, "Entra sozinha todo dia 31. As 4 que já passaram, de 31/08/2026 a 30/11/2026, entram agora. Nos meses mais curtos, entra no último dia."],
    ["2025-12-22", null, "A primeira data pode ser de, no máximo, 12 meses atrás."],
  ])("data %j até %j", (data, mesFinal, esperado) => {
    expect(resumoDaRepeticao(data, HOJE, mesFinal)).toBe(esperado);
  });
});

describe("mesesFinais", () => {
  it("começa no mês da data e vai por 60 meses", () => {
    const meses = mesesFinais("2026-12-31");

    expect(meses).toHaveLength(60);
    expect(meses[0]).toEqual({ valor: "2026-12-01", rotulo: "dezembro de 2026" });
    expect(meses[1].valor).toBe("2027-01-01");
    expect(meses[59].valor).toBe("2031-11-01");
  });

  it("sem data não oferece meses", () => expect(mesesFinais("")).toEqual([]));
});
