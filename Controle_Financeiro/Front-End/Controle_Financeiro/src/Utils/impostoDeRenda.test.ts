import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { CATEGORIAS_IMPOSTO, DADOS_IMPOSTO, lancamento } from "../test/dadosDoImposto";
import { anoInicial, avisoDaCompra, avisosDoImposto, gastosMarcados, juntarGastosIguais, limitesDoAno, montarResumoImposto, periodoDosGastos } from "./impostoDeRenda";

const resumoDe = (ano: string) => montarResumoImposto(DADOS_IMPOSTO, CATEGORIAS_IMPOSTO, ano);

describe("montarResumoImposto", () => {
  it("soma os proventos por ativo, sem diferenciar maiúsculas e espaços, e só os do ano", () => {
    expect(resumoDe("2026").proventos).toEqual({
      total: 34.6,
      ativos: [
        { nome: "PETR4", pagamentos: 2, valor: 25.5 },
        { nome: "MXRF11", pagamentos: 1, valor: 9.1 },
      ],
    });
    expect(resumoDe("2027").proventos.ativos).toEqual([{ nome: "BBDC4", pagamentos: 1, valor: 2.1 }]);
  });

  it("separa as vendas por mês e só destaca acima de R$ 20.000,00 no mês e de R$ 40.000,00 no ano", () => {
    const { vendas } = resumoDe("2026");
    expect(vendas.meses.map(({ nome, total, acimaDoLimite }) => [nome, total, acimaDoLimite])).toEqual([
      ["Março", 20000, false],
      ["Outubro", 20000.01, true],
    ]);
    expect(vendas.acimaDoLimite).toBe(true);

    const noLimite = [lancamento("2026-03-10", "Vendas", "PETR4", 20000), lancamento("2026-04-10", "Vendas", "PETR4", 20000)];
    expect(montarResumoImposto({ ...DADOS_IMPOSTO, transacoes: noLimite }, [], "2026").vendas).toMatchObject({ total: 40000, acimaDoLimite: false });
  });

  it("soma o valor vendido mesmo quando o site calculou o custo da venda", () => {
    const comCusto = [{ ...lancamento("2026-05-10", "Vendas", "PETR4", 250), custoDaVenda: 200 }];
    expect(montarResumoImposto({ ...DADOS_IMPOSTO, transacoes: comCusto }, [], "2026").vendas.total).toBe(250);
  });

  it("a compra no cartão conta no ano da fatura e a parcela no do vencimento, com aviso na virada do ano", () => {
    expect(resumoDe("2026").gastos.map((g) => [g.grupo, g.descricao, g.compradoEm])).toEqual([
      ["Saúde", "Consulta", null],
      ["Educação", "Pós", null],
      ["Saúde", "Farmácia", null],
      ["Educação", "Curso (1/2)", null],
    ]);
    const de2027 = resumoDe("2027").gastos;
    expect(de2027.map((g) => [g.descricao, g.compradoEm])).toEqual([
      ["Dentista", "2026"],
      ["Curso (2/2)", "2026"],
    ]);
    expect(avisoDaCompra(de2027[0])).toBe("Compra feita em 2026. Confira em que ano declarar.");
  });

  it("os outros valores trazem as demais receitas e a Previdência", () => {
    expect(resumoDe("2026").outros).toEqual([
      { nome: "Salário", valor: 5500 },
      { nome: "Previdência", valor: 300 },
    ]);
  });
});

describe("gastosMarcados", () => {
  it("tira o gasto desmarcado e não corta a Educação no limite", () => {
    const { gastos } = resumoDe("2026");
    const farmacia = gastos.find((g) => g.descricao === "Farmácia")!;

    expect(gastosMarcados(gastos, new Set())).toMatchObject({ saude: 330, educacao: 4100, total: 4430 });
    expect(gastosMarcados(gastos, new Set([farmacia.chave]))).toMatchObject({ saude: 250, educacao: 4100, total: 4350 });
  });
});

describe("devoluções nos gastos dedutíveis", () => {
  it("entram como linha negativa no grupo e diminuem o total", () => {
    const reembolso = { ...lancamento("2026-06-02", "Saúde", "Reembolso consulta", 200), devolucao: true };
    const { gastos } = montarResumoImposto({ ...DADOS_IMPOSTO, transacoes: [...DADOS_IMPOSTO.transacoes, reembolso] }, CATEGORIAS_IMPOSTO, "2026");

    expect(gastos.find((gasto) => gasto.descricao === "Reembolso consulta")).toMatchObject({ grupo: "Saúde", valor: -200 });
    expect(gastosMarcados(gastos, new Set())).toMatchObject({ saude: 130, educacao: 4100, total: 4230 });
  });
});

describe("anoInicial", () => {
  const anos = ["2027", "2026", "2024"];
  it.each([
    ["2027-01-01", "2026"],
    ["2027-05-31", "2026"],
    ["2027-06-01", "2027"],
    ["2026-01-10", "2027"],
  ])("em %s começa em %s", (hoje, esperado) => {
    expect(anoInicial(anos, dayjs(hoje))).toBe(esperado);
  });

  it("sem transações, não há ano", () => {
    expect(anoInicial([], dayjs("2027-01-01"))).toBe("");
  });
});

describe("limites por ano", () => {
  it("usa os do ano e, sem cadastro, os mais recentes com aviso", () => {
    expect(limitesDoAno("2025").anoDosLimites).toBe(2025);
    expect(avisosDoImposto(resumoDe("2025")).limites).toBe("Limites da declaração de 2026.");
    expect(limitesDoAno("2031").limites.educacao).toBe(3561.5);
    expect(avisosDoImposto(resumoDe("2031")).limites).toMatch(/declaração de 2026\. Confira no site da Receita Federal se eles valem para a de 2032/);
    expect(avisosDoImposto(resumoDe("2025")).educacao).toBe("até R$ 3.561,50 por pessoa");
  });
});

describe("juntarGastosIguais", () => {
  const gastosDe = (...linhas: Array<[string, string]>) =>
    montarResumoImposto(
      { transacoes: linhas.map(([data, nome]) => lancamento(data, "Saúde", nome, 10)), compras: [], cartoes: [] },
      [],
      "2026",
    ).gastos;

  it("junta pelo nome, sem diferenciar maiúsculas, acentos e espaços nas pontas", () => {
    const grupos = juntarGastosIguais(gastosDe(["2026-06-01", "Farmácia"], ["2026-07-01", "Dentista"], ["2026-12-01", " farmacia "]));

    expect(grupos.map((grupo) => grupo.length)).toEqual([2, 1]);
    expect(periodoDosGastos(grupos[0])).toBe("2 gastos, de jun a dez");
  });

  it("no mesmo mês, cita o mês uma vez", () => {
    expect(periodoDosGastos(gastosDe(["2026-06-01", "Farmácia"], ["2026-06-20", "Farmácia"]))).toBe("2 gastos, em jun");
  });
});
