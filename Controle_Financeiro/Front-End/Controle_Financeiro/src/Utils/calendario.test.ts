import { describe, expect, it } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import {
  agruparPorDia,
  etiquetasDoDia,
  filtrarLancamentos,
  lancamentosDoMes,
  semanasDoMes,
  tipoDaEtiqueta,
  valorCurto,
  type LancamentoDoDia,
} from "./calendario";

type Transacao = TransacaoResponse & { cartaoId?: number | null };

function transacao(parcial: Partial<Transacao> & Pick<Transacao, "id" | "data">): Transacao {
  return {
    descricao: `Item ${parcial.id}`,
    valor: 100,
    tipo: 2,
    usuarioId: 1,
    usuarioNome: "Cauã",
    categoriaId: 1,
    categoriaDescricao: "Categoria",
    finalidadeCategoria: Finalidade.Despesa,
    ...parcial,
  };
}

describe("semanasDoMes", () => {
  it("novembro de 2026 começa no domingo e tem 30 dias", () => {
    const semanas = semanasDoMes("2026-11");

    expect(semanas[0][0]).toBe("2026-11-01");
    expect(semanas.flat().filter(Boolean)).toHaveLength(30);
    expect(semanas.every((semana) => semana.length === 7)).toBe(true);
    // 30 dias a partir do domingo: 5 semanas, com o dia 30 na segunda-feira e o resto vazio.
    expect(semanas).toHaveLength(5);
    expect(semanas[4]).toEqual(["2026-11-29", "2026-11-30", null, null, null, null, null]);
  });

  it("deixa vazios os dias de outros meses antes do dia 1", () => {
    // 1º de dezembro de 2026 é uma terça-feira.
    const semanas = semanasDoMes("2026-12");

    expect(semanas[0].slice(0, 2)).toEqual([null, null]);
    expect(semanas[0][2]).toBe("2026-12-01");
    expect(semanas.flat().filter(Boolean)).toHaveLength(31);
  });

  it("fevereiro de 2028 (bissexto) tem 29 dias", () => {
    expect(semanasDoMes("2028-02").flat().filter(Boolean)).toHaveLength(29);
  });
});

describe("tipoDaEtiqueta", () => {
  it("separa entrada, saída, investimento e compra no cartão", () => {
    expect(tipoDaEtiqueta(transacao({ id: 1, data: "2026-11-05", tipo: 1, finalidadeCategoria: Finalidade.Receita }))).toBe("entrada");
    expect(tipoDaEtiqueta(transacao({ id: 2, data: "2026-11-05" }))).toBe("saida");
    expect(tipoDaEtiqueta(transacao({ id: 3, data: "2026-11-05", tipo: 3, finalidadeCategoria: Finalidade.Investimento }))).toBe("investimento");
    expect(tipoDaEtiqueta(transacao({ id: 4, data: "2026-11-05", cartaoId: 10 }))).toBe("cartao");
  });

  it("trata despesa antiga com categoria de investimento como investimento, não como saída", () => {
    expect(tipoDaEtiqueta(transacao({ id: 5, data: "2026-11-05", tipo: 2, finalidadeCategoria: Finalidade.Investimento }))).toBe("investimento");
  });
});

describe("lancamentosDoMes e agruparPorDia", () => {
  const transacoes = [
    transacao({ id: 1, descricao: "Salário", valor: 6200, tipo: 1, finalidadeCategoria: Finalidade.Receita, data: "2026-11-05T00:00:00" }),
    transacao({ id: 2, descricao: "Mercado", valor: 700, data: "2026-11-09T00:00:00" }),
    transacao({ id: 3, descricao: "Aluguel", valor: 1800, data: "2026-11-09T23:00:00" }),
    transacao({ id: 4, descricao: "Outubro", valor: 50, data: "2026-10-31T00:00:00" }),
    // Compra no cartão depois do fechamento: no calendário fica no dia da compra, não no mês da fatura.
    transacao({ id: 5, descricao: "Jantar", valor: 90, data: "2026-11-28T00:00:00", cartaoId: 10 }),
  ];
  const compras = [
    { id: 1, descricao: "Notebook", valorTotal: 2400, quantidadeParcelas: 6, dataCompra: "2026-11-20T00:00:00" },
    { id: 2, descricao: "Antiga", valorTotal: 100, quantidadeParcelas: 2, dataCompra: "2026-09-20T00:00:00" },
  ];

  it("pega só os lançamentos do mês, pelo dia em que aconteceram", () => {
    const itens = lancamentosDoMes(transacoes, compras, "2026-11");

    expect(itens.map((item) => item.descricao)).toEqual(["Salário", "Mercado", "Aluguel", "Notebook (6x)", "Jantar"]);
    expect(itens.find((item) => item.descricao === "Jantar")).toMatchObject({ data: "2026-11-28", tipo: "cartao" });
  });

  it("põe a compra parcelada no dia da compra como cartão, com o valor total", () => {
    const notebook = lancamentosDoMes(transacoes, compras, "2026-11").find((item) => item.chave === "p-1");

    expect(notebook).toMatchObject({ data: "2026-11-20", tipo: "cartao", valor: 2400 });
  });

  it("agrupa por dia sem empurrar o horário para outro dia", () => {
    const porDia = agruparPorDia(lancamentosDoMes(transacoes, compras, "2026-11"));

    expect(porDia.get("2026-11-09")?.map((item) => item.descricao)).toEqual(["Mercado", "Aluguel"]);
    expect(porDia.get("2026-11-05")).toHaveLength(1);
    expect(porDia.has("2026-11-10")).toBe(false);
  });

  it("filtra pelos chips do calendário", () => {
    const itens = lancamentosDoMes(transacoes, compras, "2026-11");

    expect(filtrarLancamentos(itens, "todos")).toHaveLength(5);
    expect(filtrarLancamentos(itens, "entrada").map((i) => i.descricao)).toEqual(["Salário"]);
    expect(filtrarLancamentos(itens, "saida").map((i) => i.descricao)).toEqual(["Mercado", "Aluguel"]);
    expect(filtrarLancamentos(itens, "cartao").map((i) => i.descricao)).toEqual(["Notebook (6x)", "Jantar"]);
    expect(filtrarLancamentos(itens, "investimento")).toEqual([]);
  });
});

describe("etiquetasDoDia e valorCurto", () => {
  const item = (n: number): LancamentoDoDia => ({ chave: `t-${n}`, descricao: `Item ${n}`, valor: 10, tipo: "saida", data: "2026-11-12" });

  it("mostra no máximo 2 etiquetas e conta o resto como +N", () => {
    expect(etiquetasDoDia([item(1), item(2), item(3), item(4)])).toMatchObject({ visiveis: [item(1), item(2)], restantes: 2 });
    expect(etiquetasDoDia([item(1)])).toMatchObject({ visiveis: [item(1)], restantes: 0 });
  });

  it("mostra os lançamentos de maior valor, entrada ou saída, sem mudar a lista recebida", () => {
    const cafe: LancamentoDoDia = { chave: "t-cafe", descricao: "Café", valor: 12, tipo: "saida", data: "2026-11-12" };
    const salario: LancamentoDoDia = { chave: "t-salario", descricao: "Salário", valor: 6200, tipo: "entrada", data: "2026-11-12" };
    const aluguel: LancamentoDoDia = { chave: "t-aluguel", descricao: "Aluguel", valor: 1800, tipo: "saida", data: "2026-11-12" };
    const lancamentos = [cafe, salario, aluguel];

    expect(etiquetasDoDia(lancamentos)).toEqual({ faturas: [], visiveis: [salario, aluguel], restantes: 1 });
    expect(etiquetasDoDia(lancamentos, ["nubank"])).toEqual({ faturas: ["nubank"], visiveis: [salario], restantes: 2 });
    expect(lancamentos).toEqual([cafe, salario, aluguel]);
  });

  it("põe as faturas antes dos lançamentos, dentro do mesmo limite de 2", () => {
    expect(etiquetasDoDia([item(1), item(2)], ["nubank"])).toEqual({ faturas: ["nubank"], visiveis: [item(1)], restantes: 1 });
    expect(etiquetasDoDia([item(1)], ["nubank", "inter", "itau"])).toEqual({ faturas: ["nubank", "inter"], visiveis: [], restantes: 2 });
  });

  it("escreve o valor curto com sinal e centavos só quando há", () => {
    expect(valorCurto({ valor: 6200, tipo: "entrada" })).toBe("+6.200");
    expect(valorCurto({ valor: 1800, tipo: "saida" })).toBe("−1.800");
    expect(valorCurto({ valor: 6200, tipo: "entrada" }, { oculto: true })).toBe("+••••");
    expect(valorCurto({ valor: 95.5, tipo: "saida" }, { oculto: true })).toBe("−••••");
    expect(valorCurto({ valor: 95.5, tipo: "saida" })).toBe("−95,50");
    expect(valorCurto({ valor: 500, tipo: "investimento" })).toBe("−500");
  });

  it("a compra no cartão fica sem sinal, à mostra ou escondida", () => {
    expect(valorCurto({ valor: 350, tipo: "cartao" })).toBe("350");
    expect(valorCurto({ valor: 95.5, tipo: "cartao" })).toBe("95,50");
    expect(valorCurto({ valor: 95.5, tipo: "cartao" }, { oculto: true })).toBe("••••");
  });
});

describe("venda de ativo no calendário", () => {
  const venda = (custoDaVenda: number | null) =>
    transacao({ id: 30, data: "2026-11-05", valor: 250, tipo: 1, categoriaDescricao: "Vendas", finalidadeCategoria: Finalidade.Receita, custoDaVenda });

  it("mostra o lucro da venda calculada como entrada", () => {
    expect(lancamentosDoMes([venda(200)], [], "2026-11")).toMatchObject([{ valor: 50, tipo: "entrada" }]);
  });

  it("mostra o prejuízo como saída", () => {
    expect(lancamentosDoMes([venda(300)], [], "2026-11")).toMatchObject([{ valor: -50, tipo: "saida" }]);
  });

  it("mostra a venda sem cálculo inteira", () => {
    expect(lancamentosDoMes([venda(null)], [], "2026-11")).toMatchObject([{ valor: 250, tipo: "entrada" }]);
  });
});

describe("devolução no calendário", () => {
  const compra = transacao({ id: 40, descricao: "Tênis", valor: 150, data: "2026-11-10", cartaoId: 10 });
  const estorno = transacao({ id: 41, descricao: "Estorno tênis", valor: 60, data: "2026-11-12", cartaoId: 10, devolucao: true });
  const reembolso = transacao({ id: 42, descricao: "Reembolso consulta", valor: 200, data: "2026-11-20", devolucao: true });

  it("aparece no dia em que o dinheiro voltou, com etiqueta própria e sinal de +", () => {
    const itens = lancamentosDoMes([compra, estorno, reembolso], [], "2026-11");

    expect(itens.map((item) => [item.descricao, item.tipo])).toEqual([
      ["Tênis", "cartao"],
      ["Estorno tênis", "devolucao"],
      ["Reembolso consulta", "devolucao"],
    ]);
    expect(valorCurto(itens[1])).toBe("+60");
    expect(valorCurto(itens[1], { oculto: true })).toBe("+••••");
  });

  it("aparece com as despesas e, se caiu no cartão, também no filtro do cartão", () => {
    const itens = lancamentosDoMes([compra, estorno, reembolso], [], "2026-11");

    expect(filtrarLancamentos(itens, "saida").map((item) => item.descricao)).toEqual(["Estorno tênis", "Reembolso consulta"]);
    expect(filtrarLancamentos(itens, "cartao").map((item) => item.descricao)).toEqual(["Tênis", "Estorno tênis"]);
    expect(filtrarLancamentos(itens, "entrada")).toEqual([]);
  });

  it("só a despesa que não é devolução pode receber uma", () => {
    const salario = transacao({ id: 43, data: "2026-11-05", tipo: 1, finalidadeCategoria: Finalidade.Receita });
    const itens = lancamentosDoMes([compra, estorno, salario], [{ id: 1, descricao: "Notebook", valorTotal: 2400, quantidadeParcelas: 6, dataCompra: "2026-11-20T00:00:00" }], "2026-11");

    expect(itens.filter((item) => item.podeDevolver).map((item) => item.descricao)).toEqual(["Tênis"]);
  });
});
