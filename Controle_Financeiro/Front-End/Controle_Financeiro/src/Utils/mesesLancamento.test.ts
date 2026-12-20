import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { isMesDisponivel, mesCompetenciaTransacao, mesesComLancamento, temLancamentoAposAno, type TransacaoComCartao } from "./mesesLancamento";
import { Finalidade } from "../Types/Finalidade";

const HOJE = dayjs("2026-12-20");

function transacao(parcial: Partial<TransacaoComCartao>): TransacaoComCartao {
  return {
    id: 1,
    descricao: "Lançamento",
    valor: 100,
    tipo: 2,
    usuarioId: 1,
    usuarioNome: "Usuário",
    categoriaId: 1,
    categoriaDescricao: "Categoria",
    finalidadeCategoria: Finalidade.Despesa,
    data: "2026-12-01T00:00:00",
    ...parcial,
  };
}

const cartoes = [
  { id: 10, diaFechamento: 10 },
  { id: 20, diaFechamento: 25 },
];

describe("mesCompetenciaTransacao", () => {
  it("despesa no cartão até o dia do fechamento fica no mês da compra", () => {
    const competencia = mesCompetenciaTransacao(transacao({ data: "2027-01-10T00:00:00", cartaoId: 10 }), cartoes);

    expect(competencia?.format("YYYY-MM")).toBe("2027-01");
  });

  it("despesa no cartão depois do fechamento vai para o mês seguinte", () => {
    const competencia = mesCompetenciaTransacao(transacao({ data: "2027-01-15T00:00:00", cartaoId: 10 }), cartoes);

    expect(competencia?.format("YYYY-MM")).toBe("2027-02");
  });

  it("compra em dezembro após o fechamento cai em janeiro do ano seguinte", () => {
    const competencia = mesCompetenciaTransacao(transacao({ data: "2026-12-28T00:00:00", cartao: { id: 20, nome: "Inter" } }), cartoes);

    expect(competencia?.format("YYYY-MM")).toBe("2027-01");
  });

  it("cartão sem diaFechamento conta no mês da compra", () => {
    const competencia = mesCompetenciaTransacao(transacao({ data: "2027-01-30T00:00:00", cartaoId: 99 }), [{ id: 99, diaFechamento: null }]);

    expect(competencia?.format("YYYY-MM")).toBe("2027-01");
  });

  it("receita não usa a regra do cartão", () => {
    const competencia = mesCompetenciaTransacao(transacao({ tipo: 1, data: "2027-01-15T00:00:00", cartaoId: 10 }), cartoes);

    expect(competencia?.format("YYYY-MM")).toBe("2027-01");
  });

  it("data YYYY-MM-01T00:00:00 fica no mês certo, mesmo com fuso", () => {
    expect(mesCompetenciaTransacao(transacao({ data: "2027-01-01T00:00:00" }), [])?.format("YYYY-MM")).toBe("2027-01");
    expect(mesCompetenciaTransacao(transacao({ data: "2027-01-01T00:00:00Z" }), [])?.format("YYYY-MM")).toBe("2027-01");
    expect(mesCompetenciaTransacao(transacao({ data: "2027-01-01T00:00:00-03:00" }), [])?.format("YYYY-MM")).toBe("2027-01");
  });

  it("data inválida devolve null", () => {
    expect(mesCompetenciaTransacao(transacao({ data: "data-invalida" }), [])).toBeNull();
  });
});

describe("mesesComLancamento", () => {
  it("inclui receita futura", () => {
    const meses = mesesComLancamento([transacao({ tipo: 1, finalidadeCategoria: Finalidade.Receita, data: "2027-01-05T00:00:00" })], [], []);

    expect(meses.has("2027-01")).toBe(true);
  });

  it("inclui investimento futuro", () => {
    const meses = mesesComLancamento([transacao({ finalidadeCategoria: Finalidade.Investimento, data: "2027-05-05T00:00:00" })], [], []);

    expect(meses.has("2027-05")).toBe(true);
  });

  it("inclui compra no cartão pelo mês da fatura", () => {
    const meses = mesesComLancamento([transacao({ data: "2027-01-15T00:00:00", cartaoId: 10 })], [], cartoes);

    expect(meses.has("2027-02")).toBe(true);
    expect(meses.has("2027-01")).toBe(false);
  });

  it("inclui parcela futura pelo vencimento", () => {
    const meses = mesesComLancamento(
      [],
      [{ id: 1, parcelas: [{ dataVencimento: "2027-03-10T00:00:00" }, { dataVencimento: "2027-04-10T00:00:00" }] }],
      [],
    );

    expect([...meses].sort()).toEqual(["2027-03", "2027-04"]);
  });

  it("ignora parcela sem vencimento e compra sem parcelas", () => {
    const meses = mesesComLancamento([], [{ id: 1, parcelas: [{ dataVencimento: null }] }, { id: 2, parcelas: null }], []);

    expect(meses.size).toBe(0);
  });

  it("só considera os lançamentos recebidos", () => {
    // A API só devolve os lançamentos do usuário logado; a parcela de junho/2027 de outro
    // usuário não chega à lista e, portanto, não habilita o mês.
    const doUsuarioLogado = [{ id: 1, parcelas: [{ dataVencimento: "2027-03-10T00:00:00" }] }];
    const deOutroUsuario = { id: 2, parcelas: [{ dataVencimento: "2027-06-10T00:00:00" }] };

    const meses = mesesComLancamento([], doUsuarioLogado, []);

    expect(deOutroUsuario.parcelas[0].dataVencimento).toContain("2027-06");
    expect(meses.has("2027-06")).toBe(false);
    expect(isMesDisponivel("2027-06", HOJE, meses)).toBe(false);
    expect(isMesDisponivel("2027-03", HOJE, meses)).toBe(true);
  });
});

describe("isMesDisponivel", () => {
  const meses = new Set(["2027-03"]);

  it("mês passado sem lançamento está disponível", () => {
    expect(isMesDisponivel("2023-05", HOJE, new Set())).toBe(true);
  });

  it("mês corrente está sempre disponível", () => {
    expect(isMesDisponivel("2026-12", HOJE, new Set())).toBe(true);
  });

  it("mês futuro com lançamento está disponível", () => {
    expect(isMesDisponivel("2027-03", HOJE, meses)).toBe(true);
  });

  it("mês futuro sem lançamento está indisponível", () => {
    expect(isMesDisponivel("2027-04", HOJE, meses)).toBe(false);
  });
});

describe("temLancamentoAposAno", () => {
  it("indica se há lançamento em ano posterior", () => {
    const meses = new Set(["2027-03"]);

    expect(temLancamentoAposAno(2026, meses)).toBe(true);
    expect(temLancamentoAposAno(2027, meses)).toBe(false);
  });
});
