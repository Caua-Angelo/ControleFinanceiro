import { describe, expect, it } from "vitest";

import { CATEGORIAS, DADOS } from "../test/dadosDoRelatorio";
import { Finalidade } from "../Types/Finalidade";
import { evolucaoPorMes } from "./evolucaoPorMes";
import { montarRelatorio, periodosDoRelatorio } from "./relatorio";

const SEM_DADOS = { transacoes: [], compras: [], cartoes: [] };

describe("montarRelatorio", () => {
  const dezembro = montarRelatorio(DADOS, CATEGORIAS, "2026-12");

  it("inclui cartão no mês da fatura e parcela no do vencimento, em ordem de data", () => {
    expect(dezembro.linhas.map((l) => [l.data, l.descricao, l.tipo, l.categoria, l.cartao, l.valor])).toEqual([
      ["2026-11-12", "Jantar", "Despesa", "Lazer", "Nubank", 210.15],
      ["2026-12-05", "Salário", "Receita", "Trabalho", "", 6200],
      ["2026-12-08", "Pão", "Despesa", "Mercado", "", 0.2],
      ["2026-12-09", "Feira", "Despesa", "Mercado", "", 0.1],
      ["2026-12-17", "Notebook (1/2)", "Despesa", "Eletrônicos", "Nubank", 350],
      ["2026-12-20", "Tesouro Selic", "Investimento", "Reserva", "", 500],
    ]);
  });

  it("soma os totais e as categorias em centavos", () => {
    expect(dezembro).toMatchObject({ titulo: "Dezembro de 2026", arquivo: "octapod-2026-12", meses: [] });
    expect(dezembro.totais).toEqual({ receitas: 6200, despesas: 560.45, investimentos: 500, saldo: 5139.55 });
    expect(dezembro.categorias).toEqual([
      { nome: "Eletrônicos", valor: 350 },
      { nome: "Lazer", valor: 210.15 },
      { nome: "Mercado", valor: 0.3 },
    ]);
  });

  it("no ano, traz os totais de cada mês e a soma, iguais aos do gráfico do Resumo", () => {
    const ano = montarRelatorio(DADOS, CATEGORIAS, "2026");

    expect(ano.titulo).toBe("2026");
    expect(ano.meses.map((m) => m.nome)).toEqual(["Novembro de 2026", "Dezembro de 2026"]);
    expect(ano.totais).toEqual({ receitas: 6200, despesas: 568.45, investimentos: 500, saldo: 5131.55 });
    expect(ano.linhas).toHaveLength(7);

    const grafico = evolucaoPorMes({ ...DADOS, tipo: "todos", de: "2026-11", ate: "2026-12" });
    ano.meses.forEach((mes, i) => {
      expect(mes.receitas).toBeCloseTo(grafico[i].receita);
      expect(mes.despesas).toBeCloseTo(grafico[i].despesa);
      expect(mes.investimentos).toBeCloseTo(grafico[i].investimento);
    });
  });
});

describe("devolução no relatório", () => {
  const devolucao = (id: number, valor: number, data: string, categoriaDescricao: string) => ({
    usuarioId: 1,
    usuarioNome: "Cauã",
    categoriaId: 1,
    id,
    descricao: `Estorno ${id}`,
    valor,
    tipo: 2,
    categoriaDescricao,
    finalidadeCategoria: Finalidade.Despesa,
    data: `${data}T00:00:00`,
    devolucao: true,
  });

  it("entra como linha negativa em Despesas, abate o total e a categoria que zerou sai da lista", () => {
    const comDevolucao = { ...DADOS, transacoes: [...DADOS.transacoes, devolucao(20, 60, "2026-12-12", "Lazer"), devolucao(21, 0.3, "2026-12-13", "Mercado")] };

    const relatorio = montarRelatorio(comDevolucao, CATEGORIAS, "2026-12");

    expect(relatorio.linhas.find((linha) => linha.chave === "t-20")).toMatchObject({ tipo: "Despesa", categoria: "Lazer", valor: -60 });
    expect(relatorio.totais).toEqual({ receitas: 6200, despesas: 500.15, investimentos: 500, saldo: 5199.85 });
    expect(relatorio.categorias).toEqual([
      { nome: "Eletrônicos", valor: 350 },
      { nome: "Lazer", valor: 150.15 },
    ]);
  });

  it("o total de despesas não fica abaixo de zero", () => {
    const soDevolucao = { transacoes: [devolucao(30, 90, "2026-12-12", "Lazer")], compras: [], cartoes: [] };

    expect(montarRelatorio(soDevolucao, CATEGORIAS, "2026-12").totais).toMatchObject({ despesas: 0, saldo: 0 });
  });
});

it("periodosDoRelatorio traz só o que tem lançamento, do mais novo para o mais antigo", () => {
  expect(periodosDoRelatorio(DADOS)).toEqual({ meses: ["2027-01", "2026-12", "2026-11"], anos: ["2027", "2026"] });
  expect(periodosDoRelatorio(SEM_DADOS)).toEqual({ meses: [], anos: [] });
});
