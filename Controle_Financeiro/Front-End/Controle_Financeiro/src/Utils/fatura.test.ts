import { describe, expect, it } from "vitest";

import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { comprasDasFaturas, faturasDoMes, somarCompras } from "./fatura";
import type { TransacaoComCartao } from "./mesesLancamento";

const NUBANK = { id: 10, nome: "Nubank", imagem: "", diaFechamento: 10, diaVencimento: 17 };
const INTER = { id: 20, nome: "Inter", imagem: "", diaFechamento: 5, diaVencimento: 12 };

const compra = (id: number, valor: number, data: string, extras: Partial<TransacaoComCartao> = {}): TransacaoComCartao => ({
  id,
  descricao: `Compra ${id}`,
  valor,
  tipo: 2,
  usuarioId: 1,
  usuarioNome: "T",
  categoriaId: 1,
  categoriaDescricao: "",
  finalidadeCategoria: Finalidade.Despesa,
  data: `${data}T00:00:00`,
  cartaoId: 10,
  ...extras,
});

const SOFA: CompraParceladaResponse = {
  id: 1,
  descricao: "Sofá",
  valorTotal: 200,
  quantidadeParcelas: 2,
  dataCompra: "2026-11-05T00:00:00",
  cartaoId: 10,
  categoriaId: 1,
  parcelas: [
    { id: 11, numero: 1, valor: 100, dataVencimento: "2026-11-17T00:00:00", paga: true },
    { id: 12, numero: 2, valor: 100, dataVencimento: "2026-12-17T00:00:00", paga: false },
  ],
};

const totalDoMes = (compras: ReturnType<typeof comprasDasFaturas>, mes: string) => somarCompras(compras.filter((c) => c.mes === mes));

describe("compras das faturas", () => {
  it("soma a parcela paga no mês em que ela vence e guarda a marca de paga", () => {
    const compras = comprasDasFaturas([compra(1, 50, "2026-11-03")], [SOFA], [NUBANK]);

    expect(totalDoMes(compras, "2026-11")).toBe(150);
    expect(compras.find((c) => c.id === 11)).toMatchObject({ origem: "parcela", paga: true, descricaoCompra: "Sofá" });
    expect(compras.find((c) => c.id === 1)).toMatchObject({ origem: "avista", paga: false });
  });

  it("marcar uma parcela como paga não muda o total do mês", () => {
    const paga = { ...SOFA, parcelas: SOFA.parcelas.map((p) => ({ ...p, paga: true })) };

    expect(totalDoMes(comprasDasFaturas([], [paga], [NUBANK]), "2026-12")).toBe(totalDoMes(comprasDasFaturas([], [SOFA], [NUBANK]), "2026-12"));
  });

  it("compra depois do fechamento vai para a fatura do mês seguinte", () => {
    const compras = comprasDasFaturas([compra(1, 30, "2026-12-10"), compra(2, 70, "2026-12-11")], [], [NUBANK]);

    expect(totalDoMes(compras, "2026-12")).toBe(30);
    expect(totalDoMes(compras, "2027-01")).toBe(70);
  });

  it("deixa de fora o que não é despesa em cartão cadastrado", () => {
    const transacoes = [
      compra(1, 10, "2026-12-01", { cartaoId: null }),
      compra(2, 10, "2026-12-01", { tipo: 1 }),
      compra(3, 10, "2026-12-01", { cartaoId: 99 }),
    ];

    expect(comprasDasFaturas(transacoes, [{ ...SOFA, cartaoId: 99 }], [NUBANK])).toEqual([]);
  });

  it("separa a fatura do mês por cartão e omite o cartão sem compra", () => {
    const compras = comprasDasFaturas([compra(1, 50, "2026-11-03"), compra(2, 80, "2026-12-01", { cartaoId: 20 })], [SOFA], [NUBANK, INTER]);

    expect(faturasDoMes(compras, [NUBANK, INTER], "2026-11")).toMatchObject([{ cartaoNome: "Nubank", total: 150, quantidade: 2 }]);
    expect(faturasDoMes(compras, [NUBANK, INTER], "2026-12").map((f) => [f.cartaoNome, f.total])).toEqual([["Nubank", 100], ["Inter", 80]]);
  });
});
