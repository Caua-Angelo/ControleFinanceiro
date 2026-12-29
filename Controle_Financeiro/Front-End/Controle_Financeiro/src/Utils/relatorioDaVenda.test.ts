import { describe, expect, it } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import { montarRelatorio, type DadosDoResumo } from "./relatorio";

const base = { usuarioId: 1, usuarioNome: "Cauã", categoriaId: 1 };

describe("relatório com venda de ativo", () => {
  it("separa a venda calculada em lucro e custo, com os mesmos totais do Resumo", () => {
    const dados: DadosDoResumo = {
      cartoes: [],
      compras: [],
      transacoes: [
        { ...base, id: 1, descricao: "PETR4", valor: 200, tipo: 3, categoriaDescricao: "Ações e fundos", finalidadeCategoria: Finalidade.Investimento, data: "2026-11-05", quantidade: 10 },
        { ...base, id: 2, descricao: "PETR4", valor: 250, tipo: 1, categoriaDescricao: "Vendas", finalidadeCategoria: Finalidade.Receita, data: "2026-12-05", quantidade: 10, custoDaVenda: 200, categoriaDaCompra: "Ações e fundos" },
      ],
    };

    const dezembro = montarRelatorio(dados, [], "2026-12");

    expect(dezembro.linhas.map(({ descricao, tipo, categoria, valor }) => ({ descricao, tipo, categoria, valor }))).toEqual([
      { descricao: "PETR4 (custo da venda)", tipo: "Investimento", categoria: "Ações e fundos", valor: -200 },
      { descricao: "PETR4 (lucro da venda)", tipo: "Receita", categoria: "Vendas", valor: 50 },
    ]);
    expect(dezembro.totais).toEqual({ receitas: 50, despesas: 0, investimentos: -200, saldo: 250 });
  });
});
