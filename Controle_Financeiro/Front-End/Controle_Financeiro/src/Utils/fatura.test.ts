import { describe, expect, it } from "vitest";

import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { comprasDasFaturas, faturasDoMes, pagamentosDoMes, somarCompras, vencimentoNoMes } from "./fatura";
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

  it("guarda a categoria da compra à vista e a da compra parcelada", () => {
    const compras = comprasDasFaturas([compra(1, 50, "2026-11-03", { categoriaId: 3 })], [{ ...SOFA, categoriaId: 7 }], [NUBANK]);

    expect(compras.map(({ id, categoriaId }) => [id, categoriaId])).toEqual([[11, 7], [12, 7], [1, 3]]);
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

describe("dia de pagamento", () => {
  const cartao = (diaVencimento: number) => ({ ...NUBANK, diaVencimento });

  it("usa o último dia do mês quando o vencimento não existe nele", () => {
    expect(vencimentoNoMes(31, "2027-02")).toBe("2027-02-28");
    expect(vencimentoNoMes(10, "2026-10")).toBe("2026-10-10");
  });

  it("a fatura que vence no sábado antes de um feriado é paga na terça", () => {
    const compras = comprasDasFaturas([compra(1, 80, "2026-10-02")], [], [cartao(10)]);

    expect(faturasDoMes(compras, [cartao(10)], "2026-10")[0]).toMatchObject({ vencimento: "2026-10-10", pagamento: "2026-10-13", total: 80 });
    expect(pagamentosDoMes(compras, [cartao(10)], "2026-10")).toEqual([
      { chave: "f-2026-10-10", cartaoNome: "Nubank", total: 80, mes: "2026-10", vencimento: "2026-10-10", data: "2026-10-13" },
    ]);
  });

  it("a fatura paga no mês seguinte vai para o calendário dele, sem mudar o mês nem o total da fatura", () => {
    const compras = comprasDasFaturas([compra(1, 80, "2027-01-05"), compra(2, 30, "2027-02-05")], [], [cartao(31)]);

    expect(pagamentosDoMes(compras, [cartao(31)], "2027-01")).toEqual([]);
    // 28/02/2027 é domingo: a de fevereiro também passa, para março.
    expect(pagamentosDoMes(compras, [cartao(31)], "2027-02")).toMatchObject([{ mes: "2027-01", total: 80, data: "2027-02-01" }]);
    expect(totalDoMes(compras, "2027-01")).toBe(80);
    expect(totalDoMes(compras, "2027-02")).toBe(30);
  });

  it("cartão sem compra na fatura não tem pagamento", () => {
    expect(pagamentosDoMes([], [NUBANK], "2026-10")).toEqual([]);
  });
});
