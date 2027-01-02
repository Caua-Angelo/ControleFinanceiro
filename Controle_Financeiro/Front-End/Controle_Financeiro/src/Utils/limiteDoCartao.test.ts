import { describe, expect, it } from "vitest";

import type { PagamentoFaturaResponse } from "../Services/PagamentoFaturaService";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import { comprasDasFaturas, type CompraDaFatura } from "./fatura";
import type { TransacaoComCartao } from "./mesesLancamento";
import { limiteDoCartao } from "./limiteDoCartao";

// Vence no dia 10; em janeiro e fevereiro de 2027 o dia 10 é dia útil.
const NUBANK = { id: 10, nome: "Nubank", imagem: "", diaFechamento: 3, diaVencimento: 10, limite: 5000 };
const HOJE = "2026-12-28";

let id = 0;
const compra = (valor: number, mes: string, dataCompra = "2026-12-20", extras: Partial<CompraDaFatura> = {}): CompraDaFatura => ({
  id: ++id,
  valor,
  mes,
  dataCompra: `${dataCompra}T00:00:00`,
  descricaoCompra: "Compra",
  origem: "avista",
  paga: false,
  cartaoId: 10,
  categoriaId: 1,
  ...extras,
});
const pagamento = (valor: number, mes: string, data = HOJE): PagamentoFaturaResponse => ({ id: ++id, cartaoId: 10, mes: `${mes}-01`, valor, data });

/** R$ 1.200,00 em 12 parcelas, de janeiro a dezembro de 2027. */
const parcelado = () =>
  Array.from({ length: 12 }, (_, i) => compra(100, `2027-${String(i + 1).padStart(2, "0")}`, "2026-12-20", { origem: "parcela" }));

describe("limiteDoCartao", () => {
  it("sem limite informado, não há o que mostrar", () => {
    expect(limiteDoCartao({ ...NUBANK, limite: null }, parcelado(), [], HOJE)).toBeNull();
  });

  it("compra parcelada ocupa todas as parcelas que faltam", () => {
    expect(limiteDoCartao(NUBANK, parcelado(), [], HOJE)).toEqual({ limite: 5000, usado: 1200, disponivel: 3800, passou: 0 });
  });

  it("fatura cujo dia de pagar já passou não ocupa o limite, mesmo sem marca de paga", () => {
    expect(limiteDoCartao(NUBANK, [compra(700, "2026-10", "2026-09-20"), compra(300, "2027-01")], [], HOJE)).toMatchObject({ usado: 300 });
  });

  it("compra com data depois de hoje não entra", () => {
    expect(limiteDoCartao(NUBANK, [compra(300, "2027-01", "2026-12-30")], [], HOJE)).toMatchObject({ usado: 0, disponivel: 5000 });
  });

  it("acima do limite, a sobra aparece e o disponível fica em zero", () => {
    expect(limiteDoCartao(NUBANK, [compra(5300, "2027-01")], [], HOJE)).toEqual({ limite: 5000, usado: 5300, disponivel: 0, passou: 300 });
  });

  it("pagar a fatura antecipada libera o limite na hora, e excluir o pagamento ocupa de novo", () => {
    const compras = [compra(1500, "2027-01"), compra(500, "2027-02")];

    expect(limiteDoCartao(NUBANK, compras, [], HOJE)).toMatchObject({ usado: 2000, disponivel: 3000 });
    expect(limiteDoCartao(NUBANK, compras, [pagamento(1500, "2027-01")], HOJE)).toMatchObject({ usado: 500, disponivel: 4500 });
    expect(limiteDoCartao(NUBANK, compras, [pagamento(500, "2027-01")], HOJE)).toMatchObject({ usado: 1500, disponivel: 3500 });
  });

  it("parcela marcada como paga no carnê também libera", () => {
    const compras = parcelado();
    compras[0].paga = true;

    expect(limiteDoCartao(NUBANK, compras, [], HOJE)).toMatchObject({ usado: 1100 });
  });

  it("só conta as compras do próprio cartão", () => {
    expect(limiteDoCartao(NUBANK, [compra(300, "2027-01", "2026-12-20", { cartaoId: 20 })], [], HOJE)).toMatchObject({ usado: 0 });
  });

  it("o estorno numa fatura aberta libera o limite, e excluí-lo ocupa de novo", () => {
    const compras = [compra(2000, "2027-01")];
    const estorno = compra(300, "2027-01", "2026-12-22", { valor: -300, devolucao: true });

    expect(limiteDoCartao(NUBANK, compras, [], HOJE)).toMatchObject({ usado: 2000, disponivel: 3000 });
    expect(limiteDoCartao(NUBANK, [...compras, estorno], [], HOJE)).toMatchObject({ usado: 1700, disponivel: 3300 });
  });

  it("o crédito levado à próxima fatura continua liberando o limite", () => {
    const transacao = (id: number, valor: number, data: string, devolucao = false): TransacaoComCartao => ({
      id,
      descricao: "Compra",
      valor,
      tipo: TipoTransacao.Despesa,
      usuarioId: 1,
      usuarioNome: "T",
      categoriaId: 1,
      categoriaDescricao: "",
      finalidadeCategoria: Finalidade.Despesa,
      data: `${data}T00:00:00`,
      cartaoId: 10,
      devolucao,
    });
    // Janeiro: R$ 50,00 e um estorno de R$ 200,00. Fevereiro: R$ 400,00, que ficam R$ 250,00 com o crédito.
    const compras = comprasDasFaturas([transacao(1, 50, "2026-12-05"), transacao(2, 200, "2026-12-20", true), transacao(3, 400, "2027-01-05")], [], [NUBANK]);

    expect(limiteDoCartao(NUBANK, compras, [], "2027-01-06")).toMatchObject({ usado: 250, disponivel: 4750 });
  });
});
