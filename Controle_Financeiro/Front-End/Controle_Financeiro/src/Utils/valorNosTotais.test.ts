import { describe, expect, it } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import { valorNaLista, valorNosTotais } from "./valorNosTotais";

describe("valor nos totais", () => {
  it("conta só o lucro da venda calculada e tira o custo dos investimentos", () => {
    const venda = { valor: 250, tipo: 1, finalidadeCategoria: Finalidade.Receita, custoDaVenda: 200 };

    expect(valorNosTotais(venda)).toEqual({ receita: 50, investimento: -200 });
    expect(valorNaLista(venda)).toBe(50);
  });

  it("deixa o prejuízo diminuir as receitas", () => {
    const venda = { valor: 170, tipo: 1, finalidadeCategoria: Finalidade.Receita, custoDaVenda: 200 };

    expect(valorNosTotais(venda)).toEqual({ receita: -30, investimento: -200 });
    expect(valorNaLista(venda)).toBe(-30);
  });

  it("conta a venda sem cálculo inteira, como antes", () => {
    const venda = { valor: 250, tipo: 1, finalidadeCategoria: Finalidade.Receita, custoDaVenda: null };

    expect(valorNosTotais(venda)).toEqual({ receita: 250, investimento: 0 });
    expect(valorNaLista(venda)).toBe(250);
  });

  it("conta investimento, inclusive despesa antiga com categoria de investimento, e deixa a despesa fora", () => {
    expect(valorNosTotais({ valor: 500, tipo: 3, finalidadeCategoria: Finalidade.Investimento })).toEqual({ receita: 0, investimento: 500 });
    expect(valorNosTotais({ valor: 500, tipo: 2, finalidadeCategoria: Finalidade.Investimento })).toEqual({ receita: 0, investimento: 500 });
    expect(valorNosTotais({ valor: 80, tipo: 2, finalidadeCategoria: Finalidade.Despesa })).toEqual({ receita: 0, investimento: 0 });
  });

  it("mantém o que sobrou igual ao de antes", () => {
    const compra = valorNosTotais({ valor: 200, tipo: 3, finalidadeCategoria: Finalidade.Investimento });
    const venda = valorNosTotais({ valor: 250, tipo: 1, finalidadeCategoria: Finalidade.Receita, custoDaVenda: 200 });

    expect(compra.receita + venda.receita - compra.investimento - venda.investimento).toBe(250 - 200);
  });
});
