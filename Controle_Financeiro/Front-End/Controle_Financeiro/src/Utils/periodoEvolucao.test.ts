import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { atalhoDoPeriodo, periodoDoAtalho, periodoDaLinha, periodoTudo, podeSerAte, podeSerDe } from "./periodoEvolucao";

const hoje = dayjs("2026-12-21");
// Mês futuro só com lançamento: há parcela em março de 2027.
const comLancamento = new Set(["2023-03", "2025-06", "2026-11", "2026-12", "2027-03"]);
const mesDisponivel = (chave: string) => chave <= "2026-12" || comLancamento.has(chave);

describe("periodoEvolucao", () => {
  it("linha dos gastos: N meses até o atual e os 4 seguintes", () => {
    expect(periodoDaLinha(6, hoje)).toEqual({ de: "2026-07", ate: "2027-04" });
  });

  it("atalhos 3m, 6m, 12m e 24m terminam no último mês disponível dos 4 seguintes", () => {
    expect(periodoDoAtalho(3, hoje, mesDisponivel)).toEqual({ de: "2026-10", ate: "2027-03" });
    expect(periodoDoAtalho(6, hoje, mesDisponivel)).toEqual({ de: "2026-07", ate: "2027-03" });
    expect(periodoDoAtalho(12, hoje, mesDisponivel)).toEqual({ de: "2026-01", ate: "2027-03" });
    expect(periodoDoAtalho(24, hoje, mesDisponivel)).toEqual({ de: "2025-01", ate: "2027-03" });
    // Sem nada no futuro, termina no mês atual.
    expect(periodoDoAtalho(3, hoje, (c) => c <= "2026-12")).toEqual({ de: "2026-10", ate: "2026-12" });
  });

  it("Tudo vai do primeiro ao último mês com lançamento", () => {
    expect(periodoTudo(comLancamento, hoje)).toEqual({ de: "2023-03", ate: "2027-03" });
    expect(periodoTudo([], hoje)).toEqual({ de: "2026-12", ate: "2026-12" });
  });

  it("marca o atalho que bate com o período e nenhum no personalizado", () => {
    expect(atalhoDoPeriodo({ de: "2025-01", ate: "2027-03" }, hoje, mesDisponivel, comLancamento)).toBe(24);
    expect(atalhoDoPeriodo({ de: "2023-03", ate: "2027-03" }, hoje, mesDisponivel, comLancamento)).toBe("tudo");
    expect(atalhoDoPeriodo({ de: "2024-01", ate: "2026-12" }, hoje, mesDisponivel, comLancamento)).toBeNull();
  });

  it("De não passa do Até e Até não fica antes do De nem em mês futuro sem lançamento", () => {
    const periodo = { de: "2026-03", ate: "2026-06" };
    expect(podeSerDe("2026-06", periodo)).toBe(true);
    expect(podeSerDe("2026-08", periodo)).toBe(false);
    expect(podeSerDe("2020-01", periodo)).toBe(true);

    expect(podeSerAte("2026-02", periodo, mesDisponivel)).toBe(false);
    expect(podeSerAte("2026-03", periodo, mesDisponivel)).toBe(true);
    expect(podeSerAte("2027-02", periodo, mesDisponivel)).toBe(false);
    expect(podeSerAte("2027-03", periodo, mesDisponivel)).toBe(true);
  });
});
