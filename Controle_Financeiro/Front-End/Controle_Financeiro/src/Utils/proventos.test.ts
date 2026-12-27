import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import { periodoDosProventos } from "./periodoEvolucao";
import { analisarProventos, mesesDosInvestimentos } from "./proventos";
import type { TransacaoComCartao } from "./mesesLancamento";

const HOJE = dayjs("2026-12-15T10:00:00");
let id = 1;
const lancamento = (data: string, valor: number, descricao = "PETR4", categoriaDescricao = "Rendimentos", finalidadeCategoria: number = Finalidade.Receita) =>
  ({ id: id++, descricao, valor, tipo: 1, usuarioId: 1, usuarioNome: "Teste", categoriaId: 21, categoriaDescricao, finalidadeCategoria, data: `${data}T00:00:00` }) as TransacaoComCartao;

describe("analisarProventos", () => {
  it("vai dos meses anteriores aos próximos, com o mês atual no meio", () => {
    const { meses } = analisarProventos([lancamento("2026-12-01", 1)], periodoDosProventos(6, HOJE), HOJE)!;

    expect(meses).toHaveLength(13);
    expect([meses[0].chave, meses[6].chave, meses[12].chave]).toEqual(["2026-06", "2026-12", "2027-06"]);
  });

  it("aceita qualquer período e diz onde fica o mês atual, mesmo fora dele", () => {
    const provento = [lancamento("2026-12-01", 1)];
    const em = (de: string, ate: string) => analisarProventos(provento, { de, ate }, HOJE)!;

    expect(em("2026-06", "2027-06").posicaoDeHoje).toBe(6);
    expect(em("2025-01", "2026-03")).toMatchObject({ posicaoDeHoje: 23, recebido: 0 });
    expect(em("2025-01", "2026-03").meses).toHaveLength(15);
    expect(em("2027-02", "2027-08").posicaoDeHoje).toBe(-2);
  });

  it("Tudo considera proventos, investimentos e o mês atual, sem os outros lançamentos", () => {
    const meses = mesesDosInvestimentos(
      [lancamento("2027-05-01", 1), lancamento("2024-03-01", 1, "Tesouro", "Renda fixa", Finalidade.Investimento), lancamento("2020-01-01", 1, "Salário", "Salário")],
      HOJE,
    );
    expect(meses).toEqual(["2027-05", "2024-03", "2026-12"]);
  });

  it("separa o que já caiu do que falta no mesmo mês, e o de hoje já caiu", () => {
    const { meses } = analisarProventos([lancamento("2026-12-05", 10), lancamento("2026-12-15", 0.5), lancamento("2026-12-25", 20)], periodoDosProventos(3, HOJE), HOJE)!;

    expect(meses[3]).toMatchObject({ recebido: 10.5, aReceber: 20 });
    expect(meses[3].pagamentos.map(({ data }) => data)).toEqual(["2026-12-05", "2026-12-15", "2026-12-25"]);
  });

  it("soma tudo que falta receber, até depois do gráfico, e só o recebido dos meses do gráfico", () => {
    const proventos = analisarProventos(
      [lancamento("2028-08-16", 3.5), lancamento("2027-01-04", 2.1), lancamento("2027-01-20", 0.2), lancamento("2026-11-10", 40), lancamento("2024-01-10", 99)],
      periodoDosProventos(3, HOJE),
      HOJE,
    )!;

    expect(proventos).toMatchObject({ recebido: 40, aReceber: 5.8 });
    expect(proventos.futuros.map(({ data }) => data)).toEqual(["2027-01-04", "2027-01-20", "2028-08-16"]);
  });

  it("ignora outras receitas e devolve nulo sem nenhum provento", () => {
    const outros = [lancamento("2026-12-01", 5000, "Salário", "Salário"), lancamento("2026-12-01", 50, "Taxa", "Rendimentos", Finalidade.Despesa)];

    expect(analisarProventos(outros, periodoDosProventos(6, HOJE), HOJE)).toBeNull();
    expect(analisarProventos([...outros, lancamento("2026-12-01", 7)], periodoDosProventos(6, HOJE), HOJE)!.recebido).toBe(7);
  });
});
