import { describe, expect, it } from "vitest";

import { dataComDiaDaSemana, feriadosDoAno, motivoDoAdiamento, nomeDoFeriado, proximoDiaUtil } from "./diasUteis";

describe("feriados bancários nacionais", () => {
  it.each([
    [2026, ["01-01", "02-16", "02-17", "04-03", "04-21", "05-01", "06-04", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"]],
    [2027, ["01-01", "02-08", "02-09", "03-26", "04-21", "05-01", "05-27", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"]],
  ])("lista os 13 feriados de %i", (ano, dias) => {
    expect([...feriadosDoAno(ano).keys()].sort()).toEqual(dias.map((dia) => `${ano}-${dia}`));
  });

  it("20 de novembro só é feriado nacional a partir de 2024", () => {
    expect(nomeDoFeriado("2023-11-20")).toBeNull();
    expect(nomeDoFeriado("2024-11-20")).toBe("Consciência Negra");
  });

  it("feriado só de Pernambuco ou do Recife não conta", () => {
    for (const data of ["2027-03-06", "2027-06-24", "2027-07-16", "2027-12-08"]) expect(nomeDoFeriado(data)).toBeNull();
  });
});

describe("próximo dia útil", () => {
  it.each([
    ["sábado seguido de feriado na segunda", "2026-10-10", "2026-10-13"],
    ["dia útil não muda", "2026-12-10", "2026-12-10"],
    ["domingo", "2027-01-10", "2027-01-11"],
    ["virada de mês", "2027-01-31", "2027-02-01"],
    ["virada de ano", "2027-12-31", "2027-12-31"],
    ["sábado, 1º de janeiro", "2028-01-01", "2028-01-03"],
    ["sábado de Carnaval pula segunda e terça", "2027-02-06", "2027-02-10"],
    ["Sexta-feira Santa", "2027-03-26", "2027-03-29"],
    ["São João em dia de semana", "2027-06-24", "2027-06-24"],
  ])("%s", (_nome, vencimento, pagamento) => {
    expect(proximoDiaUtil(vencimento)).toBe(pagamento);
  });
});

describe("textos", () => {
  it("explica por que o pagamento mudou de dia", () => {
    expect(motivoDoAdiamento("2026-12-10")).toBeNull();
    expect(motivoDoAdiamento("2027-01-10")).toBe("Vence no dia 10, um domingo. Por isso dá para pagar no próximo dia útil.");
    expect(motivoDoAdiamento("2026-10-10")).toBe("Vence no dia 10, um sábado, e o dia 12 é feriado. Por isso dá para pagar no próximo dia útil.");
    expect(motivoDoAdiamento("2027-02-06")).toBe("Vence no dia 6, um sábado, e os dias 8 e 9 são feriados. Por isso dá para pagar no próximo dia útil.");
    expect(motivoDoAdiamento("2026-12-25")).toBe("Vence no dia 25, feriado (Natal). Por isso dá para pagar no próximo dia útil.");
    expect(motivoDoAdiamento("2027-01-31")).toBe("Vence no dia 31/01, um domingo. Por isso dá para pagar no próximo dia útil.");
  });

  it("escreve a data com o dia da semana", () => {
    expect(dataComDiaDaSemana("2026-10-13")).toBe("ter, 13/10");
  });
});
