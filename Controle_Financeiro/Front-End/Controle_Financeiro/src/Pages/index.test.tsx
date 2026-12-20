import { render, screen, within } from "@testing-library/react";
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
    const user = await renderizarTela();

    await user.click(screen.getByRole("button", { name: /^Mês da fatura/ }));
    const painel = screen.getByRole("dialog", { name: "Escolher mês e ano" });
    await user.click(within(painel).getByRole("button", { name: "Próximo ano" }));
    await user.click(within(painel).getByRole("button", { name: "janeiro de 2027" }));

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

describe("Resumo financeiro: layout dos cards", () => {
  it("junta as colunas da evolução: a área do gráfico tem largura máxima pelo número de meses e fica centralizada", async () => {
    const user = await renderizarTela();

    const area = screen.getByTestId("area-evolucao");
    expect(area).toHaveClass("mx-auto");
    const largura6 = parseInt(area.style.maxWidth, 10);
    expect(largura6).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "12 meses" }));
    expect(parseInt(screen.getByTestId("area-evolucao").style.maxWidth, 10)).toBeGreaterThan(largura6);
  });

  it("dá a cada indicador o fundo tingido e a faixa da própria cor, com o saldo escuro", async () => {
    await renderizarTela();

    expect(screen.getByTestId("indicador-receitas")).toHaveClass("bg-receita/6", "border-l-4", "border-l-receita");
    expect(screen.getByTestId("indicador-despesas")).toHaveClass("bg-despesa/6", "border-l-4", "border-l-despesa");
    expect(screen.getByTestId("indicador-investimentos")).toHaveClass("bg-investimento/6", "border-l-4", "border-l-investimento");
    expect(screen.getByTestId("indicador-saldo")).toHaveClass("bg-abismo");
  });

  it("dá selo de ícone aos três cards, cabeçalho escuro à Fatura e linhas em espuma às Últimas transações", async () => {
    await renderizarTela();

    for (const nome of ["Evolução financeira", "Últimas transações", "Fatura do mês"]) {
      const secao = screen.getByRole("heading", { level: 2, name: nome }).closest("section") as HTMLElement;
      expect(within(secao).getByTestId("selo-card")).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { level: 2, name: "Fatura do mês" }).closest("section")).toHaveAttribute("data-variante", "escura");
    const linha = within(screen.getByTestId("lista-ultimas")).getAllByRole("article")[0];
    expect(linha).toHaveClass("bg-espuma");
  });

  it("fica dentro da página de 1280px com os títulos das seções", async () => {
    await renderizarTela();

    for (const titulo of ["Evolução financeira", "Últimas transações", "Fatura do mês"]) {
      expect(screen.getByRole("heading", { level: 2, name: titulo })).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { level: 1, name: "Resumo financeiro" }).closest(".max-w-400")).not.toBeNull();
  });

  it("mostra os indicadores um por linha no celular e com o valor sem quebra", async () => {
    await renderizarTela();

    expect(screen.getByTestId("indicadores")).toHaveClass("grid-cols-1", "sm:grid-cols-2", "lg:grid-cols-4");
    for (const nome of ["Receitas", "Despesas", "Investimentos", "Saldo final"]) {
      const valor = screen.getAllByText(nome, { selector: "p" })[0].nextElementSibling as HTMLElement;
      expect(valor).toHaveClass("whitespace-nowrap");
      expect(valor).not.toHaveClass("wrap-break-word");
    }
  });

  it("mostra o total da fatura sem quebra", async () => {
    await renderizarTela();

    expect(screen.getByTestId("total-fatura")).toHaveClass("whitespace-nowrap");
  });

  it("põe Evolução financeira e Últimas transações lado a lado, cada uma com metade, e a Fatura do mês embaixo na largura toda", async () => {
    await renderizarTela();

    const linha = screen.getByTestId("colunas-resumo");
    expect(linha).toHaveClass("items-stretch", "lg:grid-cols-2");
    expect(linha).toContainElement(screen.getByRole("heading", { name: "Evolução financeira" }));
    expect(linha).toContainElement(screen.getByRole("heading", { name: "Últimas transações" }));
    expect(linha).not.toContainElement(screen.getByRole("heading", { name: "Fatura do mês" }));

    const fatura = screen.getByRole("heading", { name: "Fatura do mês" }).closest("section");
    expect(fatura?.className).not.toMatch(/col-span/);
  });

  it("rola a lista de Últimas transações dentro do card no computador, sem sobrar bloco vazio", async () => {
    await renderizarTela();

    expect(screen.getByTestId("lista-ultimas")).toHaveClass("lg:absolute", "lg:inset-0", "lg:overflow-y-auto");
  });

  it("divide o conteúdo da fatura em duas colunas para a fatura ficar mais baixa", async () => {
    await renderizarTela();

    expect(screen.getByTestId("conteudo-fatura")).toHaveClass("lg:grid-cols-2");
  });

  it("não mostra mais o saldo acumulado no gráfico de evolução", async () => {
    await renderizarTela();

    expect(screen.queryByText("Saldo acumulado")).not.toBeInTheDocument();
  });

  it("dá mais altura aos gráficos no celular", async () => {
    await renderizarTela();

    // Mais alto no celular; no computador, 25% mais baixo que antes (h-64 → h-48).
    expect(screen.getByTestId("grafico-evolucao")).toHaveClass("h-72", "sm:h-48");
    expect(screen.getByTestId("eixo-evolucao")).toHaveClass("h-72", "sm:h-48");
    expect(screen.getByTestId("grafico-fatura")).toHaveClass("h-44");
  });

  it("mostra a legenda (receitas, despesas como parte da receita e investimentos) fora da rolagem", async () => {
    await renderizarTela();

    const legenda = screen.getByTestId("legenda-evolucao");
    expect(within(legenda).getByText("Receitas")).toBeInTheDocument();
    expect(within(legenda).getByText("Despesas (parte da receita gasta)")).toBeInTheDocument();
    expect(within(legenda).getByText("Investimentos")).toBeInTheDocument();
    expect(within(legenda).queryByText("Saldo acumulado")).not.toBeInTheDocument();
    expect(screen.getByTestId("rolagem-evolucao")).not.toContainElement(legenda);
  });

  it("faz o gráfico de evolução rolar na horizontal em vez de espremer as barras", async () => {
    const user = await renderizarTela();

    expect(screen.getByTestId("rolagem-evolucao")).toHaveClass("overflow-x-auto");
    expect(screen.getByTestId("rolagem-evolucao")).not.toContainElement(screen.getByTestId("eixo-evolucao"));
    const larguraCom6 = parseInt(screen.getByTestId("grafico-evolucao").style.minWidth, 10);
    expect(larguraCom6).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "12 meses" }));
    const larguraCom12 = parseInt(screen.getByTestId("grafico-evolucao").style.minWidth, 10);
    expect(larguraCom12).toBeGreaterThan(larguraCom6);
  });

  it("usa o mesmo seletor de mês no Mês da fatura, sem campo de data do navegador", async () => {
    const user = await renderizarTela();

    expect(document.querySelector('input[type="month"]')).toBeNull();

    await user.click(screen.getByRole("button", { name: /^Mês da fatura/ }));
    const painel = screen.getByRole("dialog", { name: "Escolher mês e ano" });
    expect(within(painel).queryByRole("button", { name: "Todos os meses" })).not.toBeInTheDocument();
    await user.click(within(painel).getByRole("button", { name: "Próximo ano" }));
    await user.click(within(painel).getByRole("button", { name: "março de 2027" }));

    expect(cabecalhoFatura()).toBe("março de 2027");
    expect(totalFatura()).toBe(brl(200));
  });

  it("mostra o nome completo do cartão ao passar o mouse no seletor de cartões", async () => {
    await renderizarTela();

    const nomes = screen.getAllByText("Nubank", { selector: "p" });
    expect(nomes.some((nome) => nome.getAttribute("title") === "Nubank")).toBe(true);
  });
});

describe("Resumo financeiro: escolher o mês clicando nos gráficos", () => {
  it("escolhe o mês no Período pelo gráfico Evolução financeira, também pelo teclado (Tab e Enter)", async () => {
    const user = await renderizarTela();

    const meses = screen.getByTestId("meses-evolucao");
    const novembro = within(meses).getByRole("button", { name: "Ver novembro de 2026" });
    novembro.focus();
    await user.keyboard("{Enter}");

    expect(seletorPeriodo()).toHaveTextContent("Novembro de 2026");
    // A fatura acompanha o mês escolhido, como no seletor de Período.
    expect(cabecalhoFatura()).toBe("novembro de 2026");
    expect(within(meses).getByRole("button", { name: "Ver novembro de 2026" })).toHaveAttribute("aria-pressed", "true");
  });

  it("mostra abaixo do gráfico os dados do mês escolhido", async () => {
    const user = await renderizarTela();

    // Dezembro/2026 no gráfico: receita 5000 e despesa 650 (mercado, compra no cartão e parcela) → 13% da receita gasto.
    expect(screen.getByTestId("resumo-mes-grafico")).toHaveTextContent(/dezembro de 2026/i);
    expect(screen.getByTestId("resumo-mes-grafico")).toHaveTextContent(`Receitas ${brl(5000)}`);
    expect(screen.getByTestId("resumo-mes-grafico")).toHaveTextContent("13% da receita gasto");

    within(screen.getByTestId("meses-evolucao")).getByRole("button", { name: "Ver novembro de 2026" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByTestId("resumo-mes-grafico")).toHaveTextContent(/novembro de 2026/i);
  });

  it("não deixa escolher pelo gráfico um mês futuro sem lançamento", async () => {
    await renderizarTela();

    const meses = screen.getByTestId("meses-evolucao");
    // Março/2027 tem parcela; abril/2027 não tem nada.
    expect(within(meses).getByRole("button", { name: "Ver março de 2027" })).toBeEnabled();
    expect(within(meses).getByRole("button", { name: "Ver abril de 2027" })).toBeDisabled();
  });

  it("escolhe o Mês da fatura pelo gráfico de planejamento, sem mudar o Período", async () => {
    const user = await renderizarTela();

    const janeiro = within(screen.getByTestId("meses-fatura")).getByRole("button", { name: "Ver janeiro de 2027" });
    janeiro.focus();
    await user.keyboard(" ");

    expect(cabecalhoFatura()).toBe("janeiro de 2027");
    expect(totalFatura()).toBe(brl(550));
    expect(seletorPeriodo()).toHaveTextContent("Dezembro de 2026");
  });
});
