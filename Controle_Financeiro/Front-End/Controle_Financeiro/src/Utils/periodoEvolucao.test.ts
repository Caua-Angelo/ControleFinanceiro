import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import {
  atalhoDoPeriodo,
  ateHoje,
  ateOLimite,
  mesesDoPeriodo,
  montarAtalhos,
  nomeDoPeriodo,
  noPeriodo,
  periodoAteHoje,
  periodoComProximo,
  periodoDaExpansao,
  periodoDaLinha,
  periodoDaUrl,
  periodoDoAtalho,
  periodoDosProventos,
  periodoFechado,
  periodoParaUrl,
  periodoTudo,
  periodoTudoAte,
  podeSerAte,
  podeSerDe,
} from "./periodoEvolucao";

const hoje = dayjs("2026-12-21");
// Mês futuro só com lançamento: há parcela em março de 2027.
const comLancamento = new Set(["2023-03", "2025-06", "2026-11", "2026-12", "2027-03"]);
const mesDisponivel = (chave: string) => chave <= "2026-12" || comLancamento.has(chave);

describe("periodoEvolucao", () => {
  it("Análise: só meses fechados, também no dia 31", () => {
    expect(periodoFechado(6, hoje)).toEqual({ de: "2026-06", ate: "2026-11" });
    expect(periodoFechado(3, dayjs("2026-12-31"))).toEqual({ de: "2026-09", ate: "2026-11" });
  });

  it("Investimentos: tantos meses para trás quanto para a frente", () => {
    expect(periodoDosProventos(6, hoje)).toEqual({ de: "2026-06", ate: "2027-06" });
  });

  it("linha dos gastos: N meses até o atual, ou até o mês futuro que estiver escolhido", () => {
    const seisMeses = periodoAteHoje(6, hoje);
    expect(seisMeses).toEqual({ de: "2026-07", ate: "2026-12" });
    expect(periodoDaLinha(seisMeses, "2026-10", hoje)).toEqual(seisMeses);
    expect(periodoDaLinha(seisMeses, "todos", hoje)).toEqual(seisMeses);
    expect(periodoDaLinha(seisMeses, "2027-03", hoje)).toEqual({ de: "2026-07", ate: "2027-03" });
    // Um período antigo, escolhido pela pessoa, não muda.
    expect(periodoDaLinha({ de: "2025-01", ate: "2025-06" }, "2027-03", hoje)).toEqual({ de: "2025-01", ate: "2025-06" });
  });

  it("linha dos gastos: abre com o próximo mês só quando ele já tem lançamento", () => {
    const comJaneiro = (chave: string) => chave <= "2027-01";
    expect(periodoComProximo(6, hoje, comJaneiro)).toEqual({ de: "2026-07", ate: "2027-01" });
    expect(periodoComProximo(6, hoje, mesDisponivel)).toEqual({ de: "2026-07", ate: "2026-12" });
    // Um mês escolhido depois do próximo continua entrando.
    expect(periodoDaLinha({ de: "2026-07", ate: "2027-01" }, "2027-03", hoje)).toEqual({ de: "2026-07", ate: "2027-03" });
    expect(periodoDaLinha({ de: "2026-07", ate: "2027-01" }, "2026-12", hoje)).toEqual({ de: "2026-07", ate: "2027-01" });
  });

  it("gráfico expandido: abre com os meses da linha e as parcelas a vencer", () => {
    expect(periodoDaExpansao({ de: "2026-07", ate: "2026-12" }, hoje, mesDisponivel)).toEqual({ de: "2026-07", ate: "2027-03" });
    expect(periodoDaExpansao({ de: "2026-07", ate: "2027-01" }, hoje, mesDisponivel)).toEqual({ de: "2026-07", ate: "2027-03" });
    expect(periodoDaExpansao({ de: "2026-07", ate: "2027-09" }, hoje, mesDisponivel)).toEqual({ de: "2026-07", ate: "2027-09" });
    expect(periodoDaExpansao({ de: "2025-01", ate: "2025-06" }, hoje, mesDisponivel)).toEqual({ de: "2025-01", ate: "2025-06" });
  });

  it("lista os meses do período e escreve o nome dele", () => {
    expect(mesesDoPeriodo({ de: "2025-11", ate: "2026-02" })).toEqual(["2025-11", "2025-12", "2026-01", "2026-02"]);
    expect(mesesDoPeriodo({ de: "2026-02", ate: "2026-02" })).toEqual(["2026-02"]);
    expect(nomeDoPeriodo({ de: "2025-11", ate: "2026-02" })).toBe("nov/25 a fev/26");
    expect(noPeriodo({ de: "2025-11", ate: "2026-02" })).toBe("de nov/25 a fev/26");
    expect(noPeriodo({ de: "2026-02", ate: "2026-02" })).toBe("em fev/26");
  });

  it("limita o Até ao mês atual ou a 5 anos à frente", () => {
    expect([ateHoje("2026-12", hoje), ateHoje("2027-01", hoje)]).toEqual([true, false]);
    expect([ateOLimite("2031-12", hoje), ateOLimite("2032-01", hoje)]).toEqual([true, false]);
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

  it("Tudo até um mês para nele, mesmo com lançamento depois ou só depois", () => {
    expect(periodoTudoAte("2026-11", comLancamento)).toEqual({ de: "2023-03", ate: "2026-11" });
    expect(periodoTudoAte("2026-11", ["2026-12"])).toEqual({ de: "2026-11", ate: "2026-11" });
    expect(periodoTudoAte("2026-11", [])).toEqual({ de: "2026-11", ate: "2026-11" });
  });

  it("marca o atalho que bate com o período e nenhum no personalizado", () => {
    const atalhos = montarAtalhos((quantidade) => periodoDoAtalho(quantidade, hoje, mesDisponivel), periodoTudo(comLancamento, hoje));
    expect(atalhos.map(({ nome }) => nome)).toEqual(["3m", "6m", "12m", "24m", "Tudo"]);
    expect(atalhoDoPeriodo({ de: "2025-01", ate: "2027-03" }, atalhos)).toBe("24m");
    expect(atalhoDoPeriodo({ de: "2023-03", ate: "2027-03" }, atalhos)).toBe("Tudo");
    expect(atalhoDoPeriodo({ de: "2024-01", ate: "2026-12" }, atalhos)).toBeNull();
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

describe("período no endereço", () => {
  it("volta do endereço igual ao que foi guardado", () => {
    expect(periodoParaUrl({ de: "2026-07", ate: "2027-12" })).toBe("2026-07_2027-12");
    expect(periodoDaUrl("2026-07_2027-12")).toEqual({ de: "2026-07", ate: "2027-12" });
  });

  it.each([null, "", "2026-07", "2026-13_2026-12", "2026-12_2026-07", "0001-01_2026-07", "2026-07_2026-12x"])("ignora %s", (texto) => {
    expect(periodoDaUrl(texto)).toBeNull();
  });
});
