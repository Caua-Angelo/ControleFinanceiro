import { describe, expect, it } from "vitest";

import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import type { PagamentoFaturaResponse } from "../Services/PagamentoFaturaService";
import { comprasDasFaturas, creditoParaAProxima, faturasDoMes, faturasPagas, pagamentosDoMes, semCredito, somarCompras, vencimentoNoMes } from "./fatura";
import type { TransacaoComCartao } from "./mesesLancamento";
import exemplos from "./exemplosDeFatura.json";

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
      { chave: "f-2026-10-10", cartaoNome: "Nubank", total: 80, mes: "2026-10", vencimento: "2026-10-10", data: "2026-10-13", falta: 80, paga: false },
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

describe("pagamento da fatura", () => {
  const pago = (id: number, valor: number, data: string, mes = "2027-01", cartaoId = 10): PagamentoFaturaResponse => ({ id, cartaoId, mes: `${mes}-01`, valor, data });
  // Compras depois do fechamento do dia 10 caem na fatura de janeiro.
  const janeiro = (pagamentos: PagamentoFaturaResponse[], ...outras: TransacaoComCartao[]) =>
    faturasDoMes(comprasDasFaturas([compra(1, 1500, "2026-12-15"), ...outras], [], [NUBANK]), [NUBANK], "2027-01", pagamentos)[0];

  it("paga tudo antes do vencimento: fica paga, com a data, e o total não muda", () => {
    const fatura = janeiro([pago(1, 1500, "2026-12-28")]);

    expect(fatura.total).toBe(1500);
    expect(fatura.situacao).toMatchObject({ paga: true, falta: 0, pagaEm: "2026-12-28", pagoRegistrado: 1500 });
  });

  it("paga uma parte: mostra quanto falta", () => {
    expect(janeiro([pago(1, 500, "2026-12-28")]).situacao).toMatchObject({ paga: false, falta: 1000, pagoRegistrado: 500, pagaEm: null });
  });

  it("vários pagamentos somam, e a data é a do último", () => {
    expect(janeiro([pago(2, 1000, "2026-12-29"), pago(1, 500, "2026-12-20")]).situacao).toMatchObject({ paga: true, pagaEm: "2026-12-29" });
  });

  it("uma compra nova numa fatura já paga volta a mostrar o que falta", () => {
    expect(janeiro([pago(1, 1500, "2026-12-28")], compra(2, 80, "2026-12-20")).situacao).toMatchObject({ paga: false, falta: 80 });
  });

  it("pagamento de outro cartão ou de outro mês não conta", () => {
    expect(janeiro([pago(1, 1500, "2026-12-28", "2027-02"), pago(2, 1500, "2026-12-28", "2027-01", 20)]).situacao).toMatchObject({ paga: false, falta: 1500 });
  });

  it("com as parcelas todas pagas no carnê, fica paga sem data", () => {
    const compras = comprasDasFaturas([], [{ ...SOFA, parcelas: [SOFA.parcelas[0]] }], [NUBANK]);
    expect(faturasDoMes(compras, [NUBANK], "2026-11")[0].situacao).toMatchObject({ paga: true, pagaEm: null, pagoNoCarne: 100 });
  });

  it("depois de excluir uma compra, a sobra aparece e a falta não fica negativa", () => {
    expect(janeiro([pago(1, 1600, "2026-12-28")]).situacao).toMatchObject({ paga: true, falta: 0, sobra: 100 });
  });

  it("o calendário recebe o que falta e se a fatura está paga", () => {
    const compras = comprasDasFaturas([compra(1, 1500, "2026-12-15")], [], [NUBANK]);
    expect(pagamentosDoMes(compras, [NUBANK], "2027-01", [pago(1, 500, "2026-12-28")])).toMatchObject([{ total: 1500, falta: 1000, paga: false }]);
    expect(pagamentosDoMes(compras, [NUBANK], "2027-01", [pago(1, 1500, "2026-12-28")])).toMatchObject([{ total: 1500, falta: 0, paga: true }]);
  });

  it("faturasPagas lista só as faturas todas pagas, por cartão e mês", () => {
    const compras = comprasDasFaturas([compra(1, 1500, "2026-12-15")], [SOFA], [NUBANK]);

    expect([...faturasPagas(compras, [pago(1, 1500, "2026-12-28")])].sort()).toEqual(["10-2026-11", "10-2027-01"]);
  });
});

describe("exemplos compartilhados com a API", () => {
  // O mesmo arquivo é conferido pelos testes da API (FaturaServiceTests), para o lembrete por e-mail
  // trazer o mesmo valor e o mesmo dia da aba Cartões.
  const cartoes = exemplos.cartoes.map((cartao) => ({ ...cartao, imagem: "" }));

  it.each(exemplos.exemplos)("$nome", (exemplo) => {
    const transacoes = exemplo.compras.map((item, indice) =>
      compra(indice + 1, item.valor, item.data, { cartaoId: item.cartaoId, devolucao: "devolucao" in item ? item.devolucao : false }),
    );
    const parceladas: CompraParceladaResponse[] = exemplo.parcelas.map((parcela, indice) => ({
      id: indice + 1,
      descricao: `Parcelada ${indice + 1}`,
      valorTotal: parcela.valor,
      quantidadeParcelas: 1,
      dataCompra: "2026-12-01T00:00:00",
      cartaoId: parcela.cartaoId,
      categoriaId: 1,
      parcelas: [{ id: indice + 1, numero: 1, valor: parcela.valor, dataVencimento: `${parcela.vencimento}T00:00:00`, paga: parcela.paga }],
    }));
    const pagamentos: PagamentoFaturaResponse[] = exemplo.pagamentos.map((pagamento, indice) => ({
      id: indice + 1,
      cartaoId: pagamento.cartaoId,
      mes: `${pagamento.mes}-01`,
      valor: pagamento.valor,
      data: "2027-01-01",
    }));

    const faturas = faturasDoMes(comprasDasFaturas(transacoes, parceladas, cartoes), cartoes, exemplo.mes, pagamentos);

    expect(faturas.map((fatura) => fatura.cartaoId)).toEqual(exemplo.faturas.map((esperada) => esperada.cartaoId));
    faturas.forEach((fatura, indice) => {
      const esperada = exemplo.faturas[indice];
      expect(fatura.total).toBeCloseTo(esperada.total, 2);
      expect(fatura.situacao.falta).toBeCloseTo(esperada.falta, 2);
      expect(fatura.situacao.paga).toBe(esperada.paga);
      expect(fatura.pagamento).toBe(esperada.pagamento);
    });
  });
});

describe("devolução e crédito na fatura", () => {
  // Nubank: fecha no dia 10 e vence no 17.
  it("o estorno entra negativo na fatura em que caiu, pela regra de fechamento", () => {
    const compras = comprasDasFaturas([compra(1, 800, "2026-12-05"), compra(2, 120, "2026-12-09", { devolucao: true })], [], [NUBANK]);
    const [fatura] = faturasDoMes(compras, [NUBANK], "2026-12");

    expect(fatura.total).toBe(680);
    expect(fatura.quantidade).toBe(2);
    expect(fatura.compras.find((item) => item.id === 2)).toMatchObject({ valor: -120, devolucao: true, origem: "avista" });
    expect(creditoParaAProxima(fatura.compras)).toBe(0);
  });

  it("o que passa da fatura fica em zero nela e vira crédito na seguinte do mesmo cartão", () => {
    const transacoes = [compra(1, 50, "2027-01-05"), compra(2, 200, "2027-01-08", { devolucao: true }), compra(3, 400, "2027-01-15"), compra(4, 90, "2027-01-15", { cartaoId: 20 })];
    const compras = comprasDasFaturas(transacoes, [], [NUBANK, INTER]);

    const [janeiro] = faturasDoMes(compras, [NUBANK], "2027-01");
    expect(janeiro).toMatchObject({ total: 0, quantidade: 2 });
    expect(janeiro.situacao).toMatchObject({ falta: 0, paga: true, sobra: 0 });
    expect(creditoParaAProxima(janeiro.compras)).toBe(150);

    const fevereiro = faturasDoMes(compras, [NUBANK, INTER], "2027-02");
    expect(fevereiro.map((fatura) => [fatura.cartaoNome, fatura.total])).toEqual([["Nubank", 250], ["Inter", 90]]);
    expect(fevereiro[0].compras.find((item) => item.origem === "credito")).toMatchObject({ valor: -150, descricaoCompra: "Crédito da fatura anterior", mesDoCredito: "2027-01" });
  });

  it("as linhas de crédito não têm categoria e saem das contas por categoria", () => {
    const compras = comprasDasFaturas([compra(1, 50, "2027-01-05"), compra(2, 200, "2027-01-08", { devolucao: true }), compra(3, 400, "2027-01-15")], [], [NUBANK]);

    expect(semCredito(compras).map((item) => item.id)).toEqual([1, 2, 3]);
    expect(compras.filter((item) => item.origem === "credito").every((item) => item.categoriaId === -1)).toBe(true);
  });

  it("fatura que as devoluções zeraram não aparece no calendário", () => {
    const compras = comprasDasFaturas([compra(1, 50, "2027-01-05"), compra(2, 200, "2027-01-08", { devolucao: true }), compra(3, 400, "2027-01-15")], [], [NUBANK]);

    expect(pagamentosDoMes(compras, [NUBANK], "2027-01")).toEqual([]);
    expect(pagamentosDoMes(compras, [NUBANK], "2027-02")).toMatchObject([{ total: 250 }]);
  });
});
