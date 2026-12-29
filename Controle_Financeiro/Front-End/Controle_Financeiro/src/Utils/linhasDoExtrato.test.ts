import { describe, expect, it } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import type { Extrato, LinhaArquivo } from "./extrato";
import { limparDescricao, montarLinhas, sugerirCategoria, type DadosDaConta } from "./linhasDoExtrato";
import type { TransacaoComCartao } from "./mesesLancamento";

const HOJE = "2026-12-24";
const NUBANK = 10;

const transacao = (dados: Partial<TransacaoComCartao>): TransacaoComCartao => ({
  id: 1,
  descricao: "Mercado Central",
  valor: 50,
  tipo: TipoTransacao.Despesa,
  usuarioId: 1,
  usuarioNome: "Cauã",
  categoriaId: 2,
  categoriaDescricao: "Mercado",
  finalidadeCategoria: Finalidade.Despesa,
  data: "2026-10-01T00:00:00",
  ...dados,
});

const dados = (mudancas: Partial<DadosDaConta> = {}): DadosDaConta => ({
  transacoes: [],
  compras: [],
  categorias: [
    { id: 1, descricao: "Salário", finalidade: Finalidade.Receita },
    { id: 2, descricao: "Mercado", finalidade: Finalidade.Despesa },
    { id: 3, descricao: "Lazer", finalidade: Finalidade.Despesa },
  ],
  cartoes: [{ id: NUBANK, nome: "Nubank", imagem: "", diaFechamento: 10, diaVencimento: 17 }],
  ...mudancas,
});

const linha = (descricao: string, valor: number, data = "2026-12-09", codigo = ""): LinhaArquivo => ({ data, descricao, valor, codigo, conta: "" });
const extrato = (linhas: LinhaArquivo[], formato: Extrato["formato"] = "ofx"): Extrato => ({ formato, cartao: false, linhas, ignoradas: 0 });
const montar = (linhas: LinhaArquivo[], mudancas: Partial<DadosDaConta> = {}, cartaoId: number | null = null) =>
  montarLinhas(extrato(linhas), cartaoId, dados(mudancas), HOJE);

describe("montarLinhas", () => {
  it("o sinal vira o tipo e a categoria vem do histórico", async () => {
    const linhas = await montar([linha("Salário", 6200), linha("MERCADO CENTRAL", -89.9)], { transacoes: [transacao({})] });
    expect(linhas).toMatchObject([
      { valor: 6200, tipo: TipoTransacao.Receita, categoriaId: null, escolhida: true, aviso: null },
      { valor: 89.9, tipo: TipoTransacao.Despesa, categoriaId: 2, escolhida: true, aviso: null },
    ]);
  });

  it("bloqueia a linha já importada e a de data futura", async () => {
    const linhas = [linha("Luz", -10), linha("Internet", -20, "2026-12-25")];
    const [luz] = await montar(linhas);
    // A transação importada pode ter sido editada depois.
    const transacoes = [transacao({ descricao: "Energia", valor: 11, identificadorImportacao: luz.identificador })];

    expect(await montar(linhas, { transacoes })).toMatchObject([
      { bloqueada: true, escolhida: false, aviso: "Já importada" },
      { bloqueada: true, escolhida: false, aviso: "Data futura" },
    ]);
  });

  it("avisa quando há lançamento de mesmo valor e tipo a até 3 dias", async () => {
    const aviso = async (mudancas: Partial<TransacaoComCartao>) =>
      (await montar([linha("Farmácia", -89.9)], { transacoes: [transacao({ descricao: "Remédio", valor: 89.9, ...mudancas })] }))[0];

    expect(await aviso({ data: "2026-12-06T00:00:00" })).toMatchObject({ escolhida: false, bloqueada: false, aviso: "Pode já estar no Octapod: Remédio, 06/12" });
    expect((await aviso({ data: "2026-12-05T00:00:00" })).aviso).toBeNull();
    expect((await aviso({ data: "2026-12-09T00:00:00", valor: 89.91 })).aviso).toBeNull();
    expect((await aviso({ data: "2026-12-09T00:00:00", tipo: TipoTransacao.Receita })).aviso).toBeNull();
  });

  it("um lançamento existente explica uma linha só", async () => {
    const linhas = await montar([linha("Ônibus", -5), linha("Ônibus", -5)], {
      transacoes: [transacao({ descricao: "Ônibus", valor: 5, data: "2026-12-09T00:00:00" })],
    });
    expect(linhas.map((l) => l.escolhida)).toEqual([false, true]);
  });

  it("a linha já importada não serve de parecido para outra compra igual", async () => {
    const primeira = [linha("Ônibus", -5)];
    const [importada] = await montar(primeira);
    const linhas = await montar([...primeira, linha("Ônibus", -5)], {
      transacoes: [transacao({ descricao: "Ônibus", valor: 5, data: "2026-12-09T00:00:00", identificadorImportacao: importada.identificador })],
    });
    expect(linhas.map((l) => l.aviso)).toEqual(["Já importada", null]);
  });

  it("no cartão, compara com a fatura inteira, inclusive as parcelas", async () => {
    const transacoes = [transacao({ descricao: "Jogo", valor: 30, data: "2026-11-11T00:00:00", cartaoId: NUBANK })];
    const compras = [
      {
        id: 1, descricao: "Mesa", valorTotal: 200, quantidadeParcelas: 2, dataCompra: "2026-11-11", cartaoId: NUBANK, categoriaId: 2,
        parcelas: [{ id: 1, numero: 1, valor: 100, dataVencimento: "2026-12-17T00:00:00", paga: false }],
      },
    ];
    const linhas = [linha("Steam", -30, "2026-12-05"), linha("Loja de móveis", -100, "2026-12-01"), linha("Steam", -30, "2026-12-15")];

    expect((await montar(linhas, { transacoes, compras }, NUBANK)).map((l) => l.aviso)).toEqual([
      "Pode já estar no Octapod: Jogo, 11/11",
      "Pode já estar no Octapod: Mesa (1 de 2), 17/12",
      null, // Depois do fechamento: é a fatura de janeiro.
    ]);
    expect((await montar(linhas, { transacoes, compras })).every((l) => l.aviso === null)).toBe(true);
  });

  it("desmarca pagamento de fatura e saldo na conta", async () => {
    const linhas = await montar([
      linha("Pagamento de fatura", -900), linha("PAGTO CARTÃO CRÉDITO", -901), linha("SALDO DO DIA", 100), linha("Pagamento de boleto", -80), linha("Compra no débito 1/2", -7),
    ]);
    expect(linhas.map((l) => l.aviso)).toEqual([
      "É o pagamento da fatura. As compras já aparecem no cartão", "É o pagamento da fatura. As compras já aparecem no cartão", "Parece um saldo, não uma transação", null, null,
    ]);
  });

  it("desmarca parcela e pagamento no cartão, e marca o estorno como devolução", async () => {
    const linhas = await montar(
      [linha("Notebook - Parcela 2/10", -350), linha("Curso 1 de 3", -40), linha("Estorno Loja", 20), linha("Pagamento recebido", 900), linha("Jantar", -60)],
      {},
      NUBANK,
    );
    expect(linhas.map((l) => l.aviso)).toEqual([
      'É uma parcela. Cadastre a compra inteira em "Nova transação"', 'É uma parcela. Cadastre a compra inteira em "Nova transação"', null, "Pagamento da fatura, não é uma receita", null,
    ]);
    expect(linhas.map((l) => [l.tipo, l.devolucao])).toEqual([
      [TipoTransacao.Despesa, false],
      [TipoTransacao.Despesa, false],
      [TipoTransacao.Despesa, true],
      [TipoTransacao.Receita, false],
      [TipoTransacao.Despesa, false],
    ]);
  });

  it("o estorno vem marcado, na categoria da despesa mais recente da mesma loja", async () => {
    const transacoes = [
      transacao({ id: 1, descricao: "Loja X", categoriaId: 3, data: "2026-11-01T00:00:00" }),
      transacao({ id: 2, descricao: "Loja X", categoriaId: 2, data: "2026-10-01T00:00:00" }),
    ];

    // Na fatura, a maioria das linhas são compras: é por elas que o site sabe de que lado está o sinal.
    const [, , estorno] = await montar([linha("Jantar", -60), linha("Padaria", -12), linha("Estorno Loja X", 90)], { transacoes }, NUBANK);

    expect(estorno).toMatchObject({ tipo: TipoTransacao.Despesa, devolucao: true, categoriaId: 3, escolhida: true, aviso: null });
  });

  it("o estorno de uma compra já lançada, com o mesmo valor, não vira aviso de lançamento parecido", async () => {
    const transacoes = [transacao({ descricao: "Loja X", valor: 90, data: "2026-12-08T00:00:00", cartaoId: NUBANK })];

    const [, , estorno] = await montar([linha("Jantar", -60), linha("Padaria", -12), linha("Estorno Loja X", 90)], { transacoes }, NUBANK);

    expect(estorno).toMatchObject({ devolucao: true, escolhida: true, aviso: null });
  });

  it("crédito na conta corrente continua como receita", async () => {
    const [credito] = await montar([linha("Reembolso consulta", 200)]);

    expect(credito).toMatchObject({ tipo: TipoTransacao.Receita, devolucao: false });
  });

  it("no cartão, aceita bancos que escrevem a compra como positiva", async () => {
    const linhas = [linha("Jantar", 60), linha("Mercado", 40), linha("Pagamento recebido", -900)];
    const tipos = (await montar(linhas, {}, NUBANK)).map((l) => l.tipo);
    expect(tipos).toEqual([TipoTransacao.Despesa, TipoTransacao.Despesa, TipoTransacao.Receita]);

    const [unica] = await montarLinhas(extrato([linha("Jantar", 60), linha("Pagamento", -60)], "csv"), NUBANK, dados(), HOJE);
    expect(unica.tipo).toBe(TipoTransacao.Despesa);
  });

  it("o identificador não muda entre leituras e separa linhas, contas e cartões", async () => {
    const linhas = [linha("Ônibus", -5), linha("Ônibus", -5), linha("Ônibus", -5, "2026-12-09", "X1")];
    const ids = async (cartaoId: number | null = null, conta = "") =>
      (await montar(linhas.map((l) => ({ ...l, conta })), {}, cartaoId)).map((l) => l.identificador);

    const primeira = await ids();
    expect(primeira).toEqual(await ids());
    expect(new Set(primeira).size).toBe(3);
    expect(primeira.every((id) => /^[0-9a-f]{64}$/.test(id))).toBe(true);
    expect(await ids(NUBANK)).not.toContain(primeira[0]);
    expect(await ids(null, "260/1")).not.toContain(primeira[0]);
  });
});

describe("sugerirCategoria", () => {
  it("usa o lançamento mais recente do mesmo tipo, com categoria que ainda serve", () => {
    const transacoes = [
      transacao({ categoriaId: 2, data: "2026-10-01T00:00:00" }),
      transacao({ categoriaId: 3, data: "2026-11-01T00:00:00" }),
      transacao({ categoriaId: 99, data: "2026-12-01T00:00:00" }),
    ];
    expect(sugerirCategoria("mercado central", TipoTransacao.Despesa, dados({ transacoes }))).toBe(3);
    expect(sugerirCategoria("mercado central", TipoTransacao.Receita, dados({ transacoes }))).toBeNull();
    expect(sugerirCategoria("Outra loja", TipoTransacao.Despesa, dados({ transacoes }))).toBeNull();
  });
});

describe("limparDescricao", () => {
  it.each([
    ["PAG*LOJA/SP", "PAG LOJA SP"],
    ["  Açaí   (centro) - R$ 5,00 + 1 ", "Açaí (centro) - R 5,00 + 1"],
    ["A1", "Transação A1"],
    ["***", "Transação"],
    ["x".repeat(150), "x".repeat(100)],
  ])("%s vira %s", (texto, limpa) => expect(limparDescricao(texto)).toBe(limpa));
});
