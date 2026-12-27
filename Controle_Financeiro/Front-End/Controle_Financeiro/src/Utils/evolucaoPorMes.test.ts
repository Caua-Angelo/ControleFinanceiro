import { describe, expect, it } from "vitest";

import { evolucaoPorMes } from "./evolucaoPorMes";
import { Finalidade } from "../Types/Finalidade";
import type { TransacaoComCartao } from "./mesesLancamento";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";

const base = { usuarioId: 1, usuarioNome: "Cauã", categoriaId: 1, categoriaDescricao: "Categoria" };
let n = 0;
const t = (valor: number, tipo: number, data: string, extra: Partial<TransacaoComCartao> = {}): TransacaoComCartao => ({
  ...base,
  id: ++n,
  descricao: "x",
  valor,
  tipo,
  data: `${data}T00:00:00`,
  finalidadeCategoria: tipo === 1 ? Finalidade.Receita : Finalidade.Despesa,
  ...extra,
});

const transacoes = [
  t(5000, 1, "2026-11-05"),
  t(300, 2, "2026-11-10"),
  // Despesa antiga com categoria de investimento: conta como investimento.
  t(1000, 2, "2026-11-12", { finalidadeCategoria: Finalidade.Investimento }),
  // Compra no cartão depois do fechamento (dia 10): vai para a fatura de dezembro.
  t(200, 2, "2026-11-20", { cartaoId: 10 }),
  // Lançamentos antigos, de três anos atrás.
  t(4000, 1, "2024-01-05"),
  t(700, 2, "2024-01-15"),
];
const compras: CompraParceladaResponse[] = [
  {
    id: 1,
    descricao: "Notebook",
    valorTotal: 300,
    quantidadeParcelas: 2,
    dataCompra: "2026-11-05T00:00:00",
    cartaoId: 10,
    categoriaId: 1,
    parcelas: [
      { id: 1, numero: 1, valor: 150, dataVencimento: "2026-12-17T00:00:00", paga: false },
      { id: 2, numero: 2, valor: 150, dataVencimento: "2027-01-17T00:00:00", paga: false },
    ],
  },
];
const cartoes = [{ id: 10, diaFechamento: 10 }];

describe("evolucaoPorMes", () => {
  it("devolve um mês por item de De a Até, virando o ano, com as regras do Resumo", () => {
    const meses = evolucaoPorMes({ transacoes, compras, cartoes, tipo: "todos", de: "2026-11", ate: "2027-01" });

    expect(meses.map((m) => m.chave)).toEqual(["2026-11", "2026-12", "2027-01"]);
    expect(meses[0]).toMatchObject({ mes: "11/26", receita: 5000, despesa: 300, investimento: 1000, gasto: 300, sobra: 4700 });
    // Compra no cartão na fatura de dezembro + parcela de dezembro.
    expect(meses[1]).toMatchObject({ despesa: 350, receita: 0 });
    expect(meses[2]).toMatchObject({ despesa: 150 });
  });

  it("monta 36 meses para ver de três anos atrás", () => {
    const meses = evolucaoPorMes({ transacoes, compras, cartoes, tipo: "todos", de: "2024-01", ate: "2026-12" });

    expect(meses).toHaveLength(36);
    expect(meses[0]).toMatchObject({ chave: "2024-01", receita: 4000, despesa: 700 });
    expect(meses[35].chave).toBe("2026-12");
  });

  it("tem 3, 6 ou 12 meses mais os 4 seguintes, como a linha dos gastos", () => {
    for (const [de, quantidade] of [["2026-10", 3], ["2026-07", 6], ["2026-01", 12]] as const) {
      expect(evolucaoPorMes({ transacoes, compras, cartoes, tipo: "todos", de, ate: "2027-04" })).toHaveLength(quantidade + 4);
    }
  });

  it("segue o filtro de tipo da barra e devolve vazio com De depois de Até", () => {
    const receitas = evolucaoPorMes({ transacoes, compras, cartoes, tipo: 1, de: "2026-11", ate: "2026-11" });
    expect(receitas[0]).toMatchObject({ receita: 5000, despesa: 0, investimento: 0 });

    expect(evolucaoPorMes({ transacoes, compras, cartoes, tipo: "todos", de: "2026-12", ate: "2026-11" })).toEqual([]);
  });

  it("soma as parcelas só com todos os tipos ou com despesas", () => {
    const investimento = t(500, 3, "2027-01-05", { finalidadeCategoria: Finalidade.Investimento });
    const janeiro = (tipo: number | "todos") =>
      evolucaoPorMes({ transacoes: [...transacoes, investimento], compras, cartoes, tipo, de: "2027-01", ate: "2027-01" })[0];

    expect(janeiro("todos")).toMatchObject({ despesa: 150, investimento: 500 });
    expect(janeiro(2)).toMatchObject({ despesa: 150, investimento: 0 });
    expect(janeiro(1)).toMatchObject({ receita: 0, despesa: 0, investimento: 0 });
    expect(janeiro(3)).toMatchObject({ receita: 0, despesa: 0, investimento: 500 });
  });
});
