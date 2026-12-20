import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import RelatorioFinanceiro from "./index";
import { listarTransacoes } from "../Services/TransacaoService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";

vi.mock("../Services/TransacaoService", () => ({ listarTransacoes: vi.fn() }));
vi.mock("../Services/CompraParceladaService", () => ({ listarComprasParceladas: vi.fn() }));
vi.mock("../Services/CartaoService", () => ({ consultarCartoes: vi.fn() }));

type Transacao = TransacaoResponse & { cartaoId?: number | null };

function transacao(parcial: Partial<Transacao> & Pick<Transacao, "id" | "descricao" | "valor" | "data">): Transacao {
  return {
    tipo: 2,
    usuarioId: 1,
    usuarioNome: "Cauã",
    categoriaId: 1,
    categoriaDescricao: "Categoria",
    finalidadeCategoria: Finalidade.Despesa,
    ...parcial,
  };
}

const cartoes: CartaoResponse[] = [{ id: 10, nome: "Nubank", imagem: "nubank.png", diaFechamento: 10, diaVencimento: 17 }];

// Hoje: 20/12/2026.
const transacoesPadrao: Transacao[] = [
  transacao({ id: 1, descricao: "Salário", valor: 5000, tipo: 1, finalidadeCategoria: Finalidade.Receita, data: "2026-12-05T00:00:00" }),
  transacao({ id: 2, descricao: "Mercado", valor: 300, data: "2026-12-10T00:00:00" }),
  transacao({ id: 3, descricao: "Tesouro Direto", valor: 1000, finalidadeCategoria: Finalidade.Investimento, data: "2026-12-12T00:00:00" }),
  // Compra no cartão depois do fechamento (dia 10): entra na fatura de dezembro.
  transacao({ id: 4, descricao: "Farmácia no cartão", valor: 200, data: "2026-11-15T00:00:00", cartaoId: 10 }),
  // Compra no cartão depois do fechamento em dezembro: entra na fatura de janeiro/2027.
  transacao({ id: 5, descricao: "Loja no cartão", valor: 400, data: "2026-12-15T00:00:00", cartaoId: 10 }),
  // Receita de um ano anterior.
  transacao({ id: 6, descricao: "Freela antigo", valor: 700, tipo: 1, finalidadeCategoria: Finalidade.Receita, data: "2024-03-08T00:00:00" }),
];

const comprasPadrao: CompraParceladaResponse[] = [
  {
    id: 1,
    descricao: "Notebook",
    valorTotal: 450,
    quantidadeParcelas: 3,
    dataCompra: "2026-11-05T00:00:00",
    cartaoId: 10,
    categoriaId: 1,
    parcelas: [
      { id: 11, numero: 1, valor: 150, dataVencimento: "2026-12-10T00:00:00", paga: false },
      { id: 12, numero: 2, valor: 150, dataVencimento: "2027-01-10T00:00:00", paga: false },
      { id: 13, numero: 3, valor: 150, dataVencimento: "2027-02-10T00:00:00", paga: false },
    ],
  },
  {
    id: 2,
    descricao: "Celular",
    valorTotal: 200,
    quantidadeParcelas: 2,
    dataCompra: "2026-11-05T00:00:00",
    cartaoId: 10,
    categoriaId: 1,
    parcelas: [
      { id: 21, numero: 1, valor: 100, dataVencimento: "2027-03-10T00:00:00", paga: false },
      { id: 22, numero: 2, valor: 100, dataVencimento: "2027-03-10T00:00:00", paga: false },
    ],
  },
];

function mockarDados({ transacoes = transacoesPadrao, compras = comprasPadrao } = {}) {
  vi.mocked(listarTransacoes).mockResolvedValue(transacoes);
  vi.mocked(listarComprasParceladas).mockResolvedValue(compras);
  vi.mocked(consultarCartoes).mockResolvedValue(cartoes);
}

async function renderizarTela() {
  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <RelatorioFinanceiro />
    </MemoryRouter>,
  );

  // Espera os dados carregarem (o card da fatura sai de "Carregando...").
  await screen.findByText(/lançamentos? neste mês/);

  return user;
}

const normalizar = (texto: string | null | undefined) => (texto ?? "").replace(/\s/g, " ");

function brl(valor: number) {
  return normalizar(valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));
}

function valorIndicador(nome: "Receitas" | "Despesas" | "Investimentos" | "Saldo final") {
  const rotulo = screen.getAllByText(nome, { selector: "p" })[0];

  return normalizar(rotulo.nextElementSibling?.textContent);
}

function totalFatura() {
  const rotulo = screen.getByText("Total gasto em todos os cartões neste mês");

  return normalizar(rotulo.nextElementSibling?.textContent);
}

function seletorPeriodo() {
  return document.getElementById("select-mes") as HTMLButtonElement;
}

/** Abre o seletor principal, navega até o ano e devolve o painel. */
async function abrirSeletorNoAno(user: ReturnType<typeof userEvent.setup>, ano: number) {
  await user.click(seletorPeriodo());

  const painel = screen.getByRole("dialog", { name: "Escolher mês e ano" });

  let anoExibido = Number(within(painel).getByText(/^\d{4}$/).textContent);

  while (anoExibido !== ano) {
    await user.click(within(painel).getByRole("button", { name: anoExibido < ano ? "Próximo ano" : "Ano anterior" }));

    anoExibido = Number(within(painel).getByText(/^\d{4}$/).textContent);
  }

  return painel;
}

async function escolherMes(user: ReturnType<typeof userEvent.setup>, ano: number, mes: string) {
  const painel = await abrirSeletorNoAno(user, ano);

  await user.click(within(painel).getByRole("button", { name: `${mes} de ${ano}` }));
}

async function escolherTodosOsMeses(user: ReturnType<typeof userEvent.setup>) {
  await user.click(seletorPeriodo());

  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Todos os meses" }));
}

function cabecalhoFatura() {
  const titulo = screen.getByRole("heading", { name: "Fatura do mês" });

  return titulo.nextElementSibling?.textContent;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 20, 12, 0, 0));
  mockarDados();
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("Resumo financeiro: caracterização dos totais", () => {
  it("dezembro de 2026 soma despesa comum, despesa no cartão após o fechamento e parcela", async () => {
    localStorage.setItem("filtros-dashboard", JSON.stringify({ mes: "2026-12", tipo: "todos" }));

    await renderizarTela();

    expect(valorIndicador("Receitas")).toBe(brl(5000));
    // 300 (Mercado) + 200 (cartão de novembro após o fechamento) + 150 (parcela).
    expect(valorIndicador("Despesas")).toBe(brl(650));
    expect(valorIndicador("Investimentos")).toBe(brl(1000));
    expect(valorIndicador("Saldo final")).toBe(brl(3350));

    expect(cabecalhoFatura()).toBe("dezembro de 2026");
    // 200 (cartão de novembro) + 150 (parcela de dezembro).
    expect(totalFatura()).toBe(brl(350));
  });
});

describe("Resumo financeiro: mês padrão e Limpar", () => {
  it("abre no mês corrente mesmo com outro mês salvo no localStorage", async () => {
    localStorage.setItem("filtros-dashboard", JSON.stringify({ mes: "2025-03", tipo: "todos" }));

    await renderizarTela();

    expect(seletorPeriodo()).toHaveTextContent("Dezembro de 2026");
    expect(valorIndicador("Despesas")).toBe(brl(650));
    expect(JSON.parse(localStorage.getItem("filtros-dashboard") ?? "{}")).not.toHaveProperty("mes");
  });

  it("tipo salvo continua sendo restaurado", async () => {
    localStorage.setItem("filtros-dashboard", JSON.stringify({ tipo: 2 }));

    await renderizarTela();

    expect(screen.getByRole("combobox")).toHaveValue("2");
    expect(valorIndicador("Receitas")).toBe(brl(0));
  });

  it("Limpar volta ao mês corrente e a Todos os tipos", async () => {
    const user = await renderizarTela();

    await escolherMes(user, 2024, "março");
    await user.selectOptions(screen.getByRole("combobox"), "2");

    expect(seletorPeriodo()).toHaveTextContent("Março de 2024");

    await user.click(screen.getByRole("button", { name: "Limpar" }));

    expect(seletorPeriodo()).toHaveTextContent("Dezembro de 2026");
    expect(screen.getByRole("combobox")).toHaveValue("todos");
    expect(screen.getByRole("button", { name: "Limpar" })).toBeDisabled();
  });
});

describe("Resumo financeiro: seletor de mês e ano", () => {
  it("mês futuro com parcela fica habilitado e, ao escolher, Despesas soma as parcelas", async () => {
    const user = await renderizarTela();

    const painel = await abrirSeletorNoAno(user, 2027);
    const marco = within(painel).getByRole("button", { name: "março de 2027" });

    expect(marco).toBeEnabled();

    await user.click(marco);

    expect(seletorPeriodo()).toHaveTextContent("Março de 2027");
    // Duas parcelas de R$ 100,00 vencendo em março de 2027.
    expect(valorIndicador("Despesas")).toBe(brl(200));
  });

  it("mês futuro sem lançamento fica desabilitado", async () => {
    const user = await renderizarTela();

    const painel = await abrirSeletorNoAno(user, 2027);

    expect(within(painel).getByRole("button", { name: "abril de 2027" })).toBeDisabled();
    // Janeiro/2027 tem a compra no cartão após o fechamento e uma parcela.
    expect(within(painel).getByRole("button", { name: "janeiro de 2027" })).toBeEnabled();
    // Sem lançamentos em 2028 ou depois.
    expect(within(painel).getByRole("button", { name: "Próximo ano" })).toBeDisabled();
  });

  it("mês de ano anterior pode ser escolhido e mostra R$ 0,00 sem lançamentos", async () => {
    const user = await renderizarTela();

    await escolherMes(user, 2023, "maio");

    expect(seletorPeriodo()).toHaveTextContent("Maio de 2023");
    expect(valorIndicador("Receitas")).toBe(brl(0));
    expect(valorIndicador("Despesas")).toBe(brl(0));
    expect(valorIndicador("Investimentos")).toBe(brl(0));
    expect(valorIndicador("Saldo final")).toBe(brl(0));
  });

  it("Todos os meses soma lançamentos de qualquer mês", async () => {
    const user = await renderizarTela();

    await escolherTodosOsMeses(user);

    expect(seletorPeriodo()).toHaveTextContent("Todos os meses");
    // 5000 + 700 (receita de 2024).
    expect(valorIndicador("Receitas")).toBe(brl(5700));
    // 300 + 200 + 400 (transações) + 150 * 3 + 100 * 2 (parcelas).
    expect(valorIndicador("Despesas")).toBe(brl(1550));
    expect(screen.getByText("Freela antigo")).toBeInTheDocument();
  });

  it("meses futuros ficam desabilitados enquanto os dados carregam", async () => {
    let liberarTransacoes: (valor: Transacao[]) => void = () => {};

    vi.mocked(listarTransacoes).mockReturnValue(new Promise((resolve) => (liberarTransacoes = resolve)));

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <RelatorioFinanceiro />
      </MemoryRouter>,
    );

    await user.click(seletorPeriodo());

    const painel = screen.getByRole("dialog");

    expect(within(painel).getByRole("button", { name: "Próximo ano" })).toBeDisabled();
    expect(within(painel).getByRole("button", { name: "dezembro de 2026" })).toBeEnabled();

    liberarTransacoes(transacoesPadrao);

    await screen.findByText(/lançamentos? neste mês/);

    expect(within(painel).getByRole("button", { name: "Próximo ano" })).toBeEnabled();
  });
});

describe("Resumo financeiro: fatura acompanha o seletor", () => {
  it("fatura acompanha o mês escolhido no seletor", async () => {
    const user = await renderizarTela();

    await escolherMes(user, 2027, "março");

    expect(cabecalhoFatura()).toBe("março de 2027");
    expect(totalFatura()).toBe(brl(200));
    expect(screen.getAllByText("Celular").length).toBeGreaterThan(0);
  });

  it("Todos os meses não muda o mês da fatura", async () => {
    const user = await renderizarTela();

    await escolherTodosOsMeses(user);

    expect(cabecalhoFatura()).toBe("dezembro de 2026");
    expect(totalFatura()).toBe(brl(350));
  });

  it("trocar o Mês da fatura não muda o seletor principal", async () => {
    await renderizarTela();

    fireEvent.change(screen.getByLabelText("Mês da fatura"), { target: { value: "2027-01" } });

    expect(cabecalhoFatura()).toBe("janeiro de 2027");
    // Janeiro/2027: compra de 15/12 após o fechamento (400) + parcela do notebook (150).
    expect(totalFatura()).toBe(brl(550));
    expect(seletorPeriodo()).toHaveTextContent("Dezembro de 2026");
  });
});

describe("Resumo financeiro: cores da paleta Octapod", () => {
  function elementoDoValor(nome: "Receitas" | "Despesas" | "Investimentos" | "Saldo final") {
    return screen.getAllByText(nome, { selector: "p" })[0].nextElementSibling as HTMLElement;
  }

  it("mostra receitas em verde, despesas em vermelho e investimentos em azul", async () => {
    await renderizarTela();

    expect(elementoDoValor("Receitas")).toHaveClass("text-receita");
    expect(elementoDoValor("Despesas")).toHaveClass("text-despesa");
    expect(elementoDoValor("Investimentos")).toHaveClass("text-investimento");
  });

  it("mostra saldo positivo em verde", async () => {
    await renderizarTela();

    expect(elementoDoValor("Saldo final")).toHaveClass("text-receita-clara");
  });

  it("mostra saldo negativo em vermelho", async () => {
    mockarDados({ transacoes: [transacao({ id: 1, descricao: "Aluguel", valor: 900, data: "2026-12-05T00:00:00" })], compras: [] });
    await renderizarTela();

    expect(elementoDoValor("Saldo final")).toHaveClass("text-despesa-clara");
  });

  it("mostra investimento nas últimas transações como Investimento, na cor de investimento", async () => {
    await renderizarTela();

    const item = screen.getAllByText("Tesouro Direto").map((el) => el.closest("article")).find(Boolean) as HTMLElement;
    expect(within(item).getByText("Investimento")).toHaveClass("text-investimento");
    expect(within(item).queryByText("Saída")).not.toBeInTheDocument();
    expect(within(item).getByText(/R\$/)).toHaveClass("text-investimento");
  });
});
