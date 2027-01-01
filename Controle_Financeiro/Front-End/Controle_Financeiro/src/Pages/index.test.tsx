import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import toast from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import RelatorioFinanceiro from "./index";
import { listarTransacoes } from "../Services/TransacaoService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { erroDaApi } from "../test/erroDaApi";
import { esperarGraficos, escolherTipo, filtroDeTipo } from "../test/interacoes";

vi.mock("../Services/OrcamentoService", () => ({ listarOrcamentos: vi.fn().mockResolvedValue([]), definirOrcamentos: vi.fn() }));
vi.mock("../Services/MetaService", () => ({ listarMetas: vi.fn().mockResolvedValue([]) }));
vi.mock("../Services/TransacaoService", () => ({ listarTransacoes: vi.fn(), criarTransacao: vi.fn(), deletarTransacao: vi.fn(), excluirTransacoes: vi.fn(), trocarCategoriaDasTransacoes: vi.fn(), alterarTransacao: vi.fn() }));
vi.mock("../Services/CompraParceladaService", () => ({
  listarComprasParceladas: vi.fn(),
  criarCompraParcelada: vi.fn(),
  atualizarCompraParcelada: vi.fn(),
  deletarCompraParcelada: vi.fn(),
  marcarParcelaComoPaga: vi.fn(),
  reabrirParcela: vi.fn(),
}));
vi.mock("../Services/CartaoService", () => ({ consultarCartoes: vi.fn() }));
vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn().mockResolvedValue([]) }));
vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn().mockResolvedValue({ id: 1, nome: "Cauã", dataNascimento: "1996-01-01", email: "teste@exemplo.test" }) }));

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

// "evolucao" abre o gráfico de evolução expandido, pelo botão da linha dos gastos da Visão geral (a aba Evolução saiu).
type Aba = "visao-geral" | "evolucao" | "transacoes" | "cartoes";

async function renderizarTela(aba: Aba = "visao-geral") {
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={[aba === "visao-geral" || aba === "evolucao" ? "/" : `/?aba=${aba}`]}>
      <RelatorioFinanceiro />
    </MemoryRouter>,
  );

  // Espera os dados carregarem (a aba Cartões passa a mostrar o total da fatura).
  await esperarCarregar();

  if (aba === "evolucao") {
    await user.click(screen.getByRole("button", { name: "Ver o gráfico maior" }));
    await esperarGraficos();
  }

  return user;
}

const modalEvolucao = () => screen.getByTestId("modal-evolucao");

async function esperarCarregar() {
  await screen.findByRole("tab", { name: /^Cartões · / });
  await esperarGraficos();
}

async function abrirAba(user: ReturnType<typeof userEvent.setup>, nome: "Visão geral" | "Evolução" | "Transações" | RegExp) {
  await user.click(screen.getByRole("tab", { name: nome }));
}

const normalizar = (texto: string | null | undefined) => (texto ?? "").replace(/\s/g, " ");

function brl(valor: number) {
  return normalizar(valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));
}

const ID_DO_INDICADOR = { Receitas: "receitas", Despesas: "despesas", Investimentos: "investimentos" } as const;

function elementoDoValor(nome: keyof typeof ID_DO_INDICADOR) {
  return screen.getByTestId(`valor-${ID_DO_INDICADOR[nome]}`);
}

function valorIndicador(nome: keyof typeof ID_DO_INDICADOR) {
  return normalizar(elementoDoValor(nome).textContent);
}

const tipoMarcado = () => within(filtroDeTipo()!).getByRole("button", { pressed: true }).textContent;

function totalFatura() {
  const rotulo = screen.getByText(/^Total das faturas de /);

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

  return within(titulo.closest("section")!).getByTestId("mes-fatura-titulo").textContent;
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

    const user = await renderizarTela();

    expect(valorIndicador("Receitas")).toBe(brl(5000));
    // 300 (Mercado) + 200 (cartão de novembro após o fechamento) + 150 (parcela).
    expect(valorIndicador("Despesas")).toBe(brl(650));
    expect(valorIndicador("Investimentos")).toBe(brl(1000));
    expect(normalizar(screen.getByTestId("parte-sobrou").getAttribute("aria-label"))).toBe(`67% sobrou: ${brl(3350)}`);

    await abrirAba(user, /^Cartões/);
    await esperarGraficos();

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

    expect(tipoMarcado()).toBe("Despesas");
    expect(valorIndicador("Receitas")).toBe(brl(0));
  });

  it("Limpar volta ao mês corrente e a Todos, e some quando não há filtro", async () => {
    const user = await renderizarTela();

    await escolherMes(user, 2024, "março");
    await escolherTipo(user, "Despesas");

    expect(seletorPeriodo()).toHaveTextContent("Março de 2024");

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));

    expect(seletorPeriodo()).toHaveTextContent("Dezembro de 2026");
    expect(tipoMarcado()).toBe("Todos");
    expect(screen.queryByRole("button", { name: "Limpar filtros" })).not.toBeInTheDocument();
  });
});

describe("Resumo financeiro: carregamento", () => {
  it("guarda o lugar da barra só até a primeira resposta", async () => {
    let responder: (transacoes: Transacao[]) => void = () => {};
    vi.mocked(listarTransacoes).mockReturnValueOnce(new Promise((resolve) => (responder = resolve)));
    render(
      <MemoryRouter>
        <RelatorioFinanceiro />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("lugar-da-barra")).toBeInTheDocument();
    expect(screen.getByTestId("lugar-da-linha")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Definir limites" })).toBeDisabled();

    responder(transacoesPadrao);

    expect(await screen.findByTestId("barra-receita")).toBeInTheDocument();
    expect(screen.queryByTestId("lugar-da-barra")).not.toBeInTheDocument();
    expect(screen.queryByTestId("lugar-da-linha")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Definir limites" })).toBeEnabled();
  });
});

describe("Resumo financeiro: filtro de investimentos", () => {
  const comInvestimento = [
    ...transacoesPadrao.filter((t) => t.id !== 3),
    transacao({ id: 7, descricao: "Tesouro IPCA+", valor: 500, tipo: 3, finalidadeCategoria: Finalidade.Investimento, data: "2026-12-12T00:00:00" }),
  ];

  it("mostra só o investimento nos totais, no calendário e na lista, sem as parcelas", async () => {
    mockarDados({ transacoes: comInvestimento });
    const user = await renderizarTela();

    await escolherTipo(user, "Investimentos");

    expect(valorIndicador("Receitas")).toBe(brl(0));
    expect(valorIndicador("Despesas")).toBe(brl(0));
    expect(valorIndicador("Investimentos")).toBe(brl(500));
    expect(document.querySelector('[data-data="2026-12-12"]')).toHaveTextContent("Tesouro IPCA+");
    expect(document.querySelector('[data-data="2026-12-10"]')).not.toHaveTextContent("Mercado");

    await abrirAba(user, "Transações");

    expect((await screen.findAllByText("Tesouro IPCA+")).length).toBeGreaterThan(0);
    expect(screen.queryByText("Mercado")).not.toBeInTheDocument();
    expect(screen.queryByText("Notebook")).not.toBeInTheDocument();
  });

  it("Limpar tira o filtro de investimentos", async () => {
    const user = await renderizarTela();

    await escolherTipo(user, "Investimentos");
    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));

    expect(tipoMarcado()).toBe("Todos");
    expect(valorIndicador("Despesas")).toBe(brl(650));
  });
});

describe("Resumo financeiro: filtro Cartão", () => {
  it("mostra só as despesas pagas com cartão, nos totais, na linha dos gastos e no calendário", async () => {
    const user = await renderizarTela();

    await escolherTipo(user, "Cartão");

    // 200 (cartão de novembro após o fechamento) + 150 (parcela), sem os 300 do Mercado.
    expect(valorIndicador("Despesas")).toBe(brl(350));
    expect(valorIndicador("Receitas")).toBe(brl(0));
    expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toMatch(/350,00/);
    expect(document.querySelector('[data-data="2026-12-10"]')).not.toHaveTextContent("Mercado");
    expect(JSON.parse(localStorage.getItem("filtros-dashboard") ?? "{}")).toEqual({ tipo: "cartao" });

    // Transações não separa o cartão: lá ele vale como Despesas.
    await abrirAba(user, "Transações");
    expect(within(filtroDeTipo()!).queryByRole("button", { name: "Cartão" })).not.toBeInTheDocument();
    expect(tipoMarcado()).toBe("Despesas");
    expect((await screen.findAllByText("Mercado")).length).toBeGreaterThan(0);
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

  it("mês de ano anterior pode ser escolhido e mostra R$ 0,00 sem transações", async () => {
    const user = await renderizarTela();

    await escolherMes(user, 2023, "maio");

    expect(seletorPeriodo()).toHaveTextContent("Maio de 2023");
    expect(valorIndicador("Receitas")).toBe(brl(0));
    expect(valorIndicador("Despesas")).toBe(brl(0));
    expect(valorIndicador("Investimentos")).toBe(brl(0));
  });

  it("Todos os meses soma lançamentos de qualquer mês", async () => {
    const user = await renderizarTela();

    await escolherTodosOsMeses(user);

    expect(seletorPeriodo()).toHaveTextContent("Todos os meses");
    // 5000 + 700 (receita de 2024).
    expect(valorIndicador("Receitas")).toBe(brl(5700));
    // 300 + 200 + 400 (transações) + 150 * 3 + 100 * 2 (parcelas).
    expect(valorIndicador("Despesas")).toBe(brl(1550));

    await abrirAba(user, "Transações");
    expect((await screen.findAllByText("Freela antigo")).length).toBeGreaterThan(0);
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

    await esperarCarregar();

    expect(within(painel).getByRole("button", { name: "Próximo ano" })).toBeEnabled();
  });
});

describe("Resumo financeiro: fatura acompanha o seletor", () => {
  it("fatura acompanha o mês escolhido no seletor", async () => {
    const user = await renderizarTela();

    await escolherMes(user, 2027, "março");
    await abrirAba(user, /^Cartões/);
    await esperarGraficos();

    expect(cabecalhoFatura()).toBe("março de 2027");
    expect(totalFatura()).toBe(brl(200));
    expect(screen.getAllByText("Celular").length).toBeGreaterThan(0);
  });

  it("Todos os meses não muda o mês da fatura", async () => {
    const user = await renderizarTela();

    await escolherTodosOsMeses(user);
    await abrirAba(user, /^Cartões/);
    await esperarGraficos();

    expect(cabecalhoFatura()).toBe("dezembro de 2026");
    expect(totalFatura()).toBe(brl(350));
  });

  it("trocar o Mês da fatura não muda o seletor principal", async () => {
    const user = await renderizarTela("cartoes");

    await user.click(screen.getByRole("button", { name: /^Mês da fatura/ }));
    const painel = screen.getByRole("dialog", { name: "Escolher mês e ano" });
    await user.click(within(painel).getByRole("button", { name: "Próximo ano" }));
    await user.click(within(painel).getByRole("button", { name: "janeiro de 2027" }));

    expect(cabecalhoFatura()).toBe("janeiro de 2027");
    // Janeiro/2027: compra de 15/12 após o fechamento (400) + parcela do notebook (150).
    expect(totalFatura()).toBe(brl(550));
    await abrirAba(user, "Visão geral");
    expect(seletorPeriodo()).toHaveTextContent("Dezembro de 2026");
  });
});

describe("Resumo financeiro: cores da paleta Octapod", () => {
  it("mostra receitas em verde, despesas em vermelho e investimentos em azul", async () => {
    await renderizarTela();

    expect(elementoDoValor("Receitas")).toHaveClass("text-resumo-receita");
    expect(elementoDoValor("Despesas")).toHaveClass("text-resumo-despesa");
    expect(elementoDoValor("Investimentos")).toHaveClass("text-resumo-investimento");
  });

  it("mostra investimento na lista de transações como Investimento, na cor de investimento", async () => {
    await renderizarTela("transacoes");

    // Linha da tabela (desktop) de "Tesouro Direto": rótulo Investimento e valor em azul.
    const [descricao] = await screen.findAllByText("Tesouro Direto");
    const linha = descricao.parentElement as HTMLElement;
    expect(within(linha).getByText("Investimento")).toBeInTheDocument();
    expect(within(linha).queryByText("Despesa")).not.toBeInTheDocument();
    expect(within(linha).getByText(/R\$/)).toHaveClass("text-investimento");
  });
});

describe("Resumo financeiro: layout dos cards", () => {
  it("junta as colunas da evolução: a área do gráfico tem largura máxima pelo número de meses e fica centralizada", async () => {
    const user = await renderizarTela("evolucao");

    const area = screen.getByTestId("area-evolucao");
    expect(area).toHaveClass("mx-auto");
    const largura6 = parseInt(area.style.maxWidth, 10);
    expect(largura6).toBeGreaterThan(0);

    // Área de toque de 40px nos atalhos de período do gráfico expandido.
    for (const nome of ["3m", "6m", "12m", "24m", "Tudo"]) expect(within(modalEvolucao()).getByRole("button", { name: nome })).toHaveClass("alvo-toque");
    await user.click(within(modalEvolucao()).getByRole("button", { name: "12m" }));
    expect(parseInt(screen.getByTestId("area-evolucao").style.maxWidth, 10)).toBeGreaterThan(largura6);
  });

  it("mostra os totais dois por linha no celular e lado a lado no computador", async () => {
    await renderizarTela();

    expect(screen.getByTestId("indicadores")).toHaveClass("grid-cols-2", "xl:grid-cols-4");
  });

  it("dá selo de ícone aos cards de Evolução, Transações e Fatura, cabeçalho escuro à Fatura e linhas em espuma na lista", async () => {
    const user = await renderizarTela("evolucao");

    const selo = (nome: string) => within(screen.getByRole("heading", { level: 2, name: nome }).closest("section") as HTMLElement).getByTestId("selo-card");

    expect(selo("Evolução financeira")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await abrirAba(user, "Transações");
    await screen.findByRole("heading", { level: 2, name: "Transações" });
    expect(selo("Transações")).toBeInTheDocument();

    await abrirAba(user, /^Cartões/);
    await esperarGraficos();
    expect(selo("Fatura do mês")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Fatura do mês" }).closest("section")).toHaveAttribute("data-variante", "escura");
  });

  it("fica dentro da página de 1600px com o título do Resumo para leitores de tela", async () => {
    await renderizarTela();

    const titulo = screen.getByRole("heading", { level: 1, name: "Resumo financeiro" });
    expect(titulo).toHaveClass("sr-only");
    expect(titulo.closest(".max-w-400")).not.toBeNull();
  });

  it("mostra os totais com o valor sem quebra", async () => {
    await renderizarTela();

    for (const nome of ["Receitas", "Despesas", "Investimentos"] as const) {
      expect(elementoDoValor(nome)).toHaveClass("whitespace-nowrap");
      expect(elementoDoValor(nome)).not.toHaveClass("wrap-break-word");
    }
  });

  it("mostra o total da fatura sem quebra e o conteúdo da fatura em duas colunas", async () => {
    await renderizarTela("cartoes");

    expect(screen.getByTestId("total-fatura")).toHaveClass("whitespace-nowrap");
    expect(screen.getByTestId("conteudo-fatura")).toHaveClass("lg:grid-cols-2");
  });

  it("não mostra mais o saldo acumulado no gráfico de evolução", async () => {
    await renderizarTela("evolucao");

    expect(screen.queryByText("Saldo acumulado")).not.toBeInTheDocument();
  });

  it("dá mais altura aos gráficos no celular", async () => {
    const user = await renderizarTela("evolucao");

    // Mais alto no celular e, no gráfico expandido, também no computador.
    expect(screen.getByTestId("grafico-evolucao")).toHaveClass("h-72", "sm:h-80");
    expect(screen.getByTestId("eixo-evolucao")).toHaveClass("h-72", "sm:h-80");

    await user.keyboard("{Escape}");
    await abrirAba(user, /^Cartões/);
    await esperarGraficos();
    expect(screen.getByTestId("grafico-fatura")).toHaveClass("h-44");
  });

  it("mostra a legenda (receitas, despesas como parte da receita e investimentos) fora da rolagem", async () => {
    await renderizarTela("evolucao");

    const legenda = screen.getByTestId("legenda-evolucao");
    expect(within(legenda).getByText("Receitas")).toBeInTheDocument();
    expect(within(legenda).getByText("Despesas (quanto da receita foi gasto)")).toBeInTheDocument();
    expect(within(legenda).getByText("Investimentos")).toBeInTheDocument();
    expect(within(legenda).queryByText("Saldo acumulado")).not.toBeInTheDocument();
    expect(screen.getByTestId("rolagem-evolucao")).not.toContainElement(legenda);
  });

  it("faz o gráfico de evolução rolar na horizontal em vez de espremer as barras", async () => {
    const user = await renderizarTela("evolucao");

    expect(screen.getByTestId("rolagem-evolucao")).toHaveClass("overflow-x-auto");
    expect(screen.getByTestId("rolagem-evolucao")).not.toContainElement(screen.getByTestId("eixo-evolucao"));
    const larguraCom6 = parseInt(screen.getByTestId("grafico-evolucao").style.minWidth, 10);
    expect(larguraCom6).toBeGreaterThan(0);

    await user.click(within(modalEvolucao()).getByRole("button", { name: "12m" }));
    const larguraCom12 = parseInt(screen.getByTestId("grafico-evolucao").style.minWidth, 10);
    expect(larguraCom12).toBeGreaterThan(larguraCom6);
  });

  it("usa o mesmo seletor de mês no Mês da fatura, sem campo de data do navegador", async () => {
    const user = await renderizarTela("cartoes");

    expect(document.querySelector('input[type="month"]')).toBeNull();

    await user.click(screen.getByRole("button", { name: /^Mês da fatura/ }));
    const painel = screen.getByRole("dialog", { name: "Escolher mês e ano" });
    expect(within(painel).queryByRole("button", { name: "Todos os meses" })).not.toBeInTheDocument();
    await user.click(within(painel).getByRole("button", { name: "Próximo ano" }));
    await user.click(within(painel).getByRole("button", { name: "março de 2027" }));

    expect(cabecalhoFatura()).toBe("março de 2027");
    expect(totalFatura()).toBe(brl(200));
  });

  it("o nome comprido do cartão quebra a linha em vez de ser cortado no seletor de cartões", async () => {
    await renderizarTela("cartoes");

    const nomes = screen.getAllByText("Nubank", { selector: "p" });
    expect(nomes.some((nome) => nome.classList.contains("wrap-anywhere"))).toBe(true);
    expect(nomes.some((nome) => nome.classList.contains("truncate"))).toBe(false);
  });
});

describe("Resumo financeiro: escolher o mês clicando nos gráficos", () => {
  it("escolhe o mês no Período pelo gráfico Evolução financeira, também pelo teclado (Tab e Enter)", async () => {
    const user = await renderizarTela("evolucao");

    const meses = screen.getByTestId("meses-evolucao");
    const novembro = within(meses).getByRole("button", { name: "Ver novembro de 2026" });
    novembro.focus();
    await user.keyboard("{Enter}");

    expect(seletorPeriodo()).toHaveTextContent("Novembro de 2026");
    expect(within(meses).getByRole("button", { name: "Ver novembro de 2026" })).toHaveAttribute("aria-pressed", "true");

    // A fatura acompanha o mês escolhido, como no seletor de Período.
    await user.keyboard("{Escape}");
    await abrirAba(user, /^Cartões/);
    await esperarGraficos();
    expect(cabecalhoFatura()).toBe("novembro de 2026");
  });

  it("abre a caixinha com os dados do mês ao escolher um mês no gráfico e fecha com Esc, com o botão e clicando fora", async () => {
    const user = await renderizarTela("evolucao");
    const abrirDezembro = async () => {
      within(screen.getByTestId("meses-evolucao")).getByRole("button", { name: "Ver dezembro de 2026" }).focus();
      await user.keyboard("{Enter}");
      return screen.getByRole("dialog", { name: /dezembro de 2026/i });
    };

    // Fechada até escolher um mês no gráfico; a linha de texto abaixo do gráfico não existe mais.
    expect(screen.queryByTestId("caixa-mes")).not.toBeInTheDocument();
    expect(screen.queryByTestId("resumo-mes-grafico")).not.toBeInTheDocument();

    // Dezembro/2026 no gráfico: receita 5000, despesa 650 (mercado, compra no cartão e parcela), investimento 1000 → 13%.
    const caixa = await abrirDezembro();
    expect(caixa).toHaveTextContent(`Receitas${brl(5000)}`);
    expect(caixa).toHaveTextContent(`Despesas${brl(650)}`);
    expect(caixa).toHaveTextContent(`Investimentos${brl(1000)}`);
    expect(within(caixa).getByTestId("percentual-gasto")).toHaveTextContent("13%");
    // Dentro da área do gráfico, sem ficar cortada pela rolagem.
    expect(screen.getByTestId("area-evolucao")).toContainElement(caixa);
    expect(screen.getByTestId("rolagem-evolucao")).not.toContainElement(caixa);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: /dezembro de 2026/i })).not.toBeInTheDocument();

    await abrirDezembro();
    await user.click(screen.getByRole("button", { name: "Fechar" }));
    expect(screen.queryByTestId("caixa-mes")).not.toBeInTheDocument();

    await abrirDezembro();
    await user.click(screen.getByRole("heading", { name: "Evolução financeira" }));
    expect(screen.queryByTestId("caixa-mes")).not.toBeInTheDocument();
  });

  it("o gráfico expandido vai até o último mês futuro com lançamento, sem mês futuro vazio", async () => {
    await renderizarTela("evolucao");

    const meses = screen.getByTestId("meses-evolucao");
    // Março/2027 tem parcela; abril/2027 não tem nada e fica de fora do período do gráfico.
    expect(within(meses).getByRole("button", { name: "Ver março de 2027" })).toBeEnabled();
    expect(within(meses).queryByRole("button", { name: "Ver abril de 2027" })).not.toBeInTheDocument();
    expect(screen.queryByTestId("caixa-mes")).not.toBeInTheDocument();
  });

  it("escolhe o Mês da fatura pelo gráfico de planejamento, sem mudar o Período", async () => {
    const user = await renderizarTela("cartoes");

    const janeiro = within(screen.getByTestId("meses-fatura")).getByRole("button", { name: "Ver janeiro de 2027" });
    janeiro.focus();
    await user.keyboard(" ");

    expect(cabecalhoFatura()).toBe("janeiro de 2027");
    expect(totalFatura()).toBe(brl(550));
    await abrirAba(user, "Visão geral");
    expect(seletorPeriodo()).toHaveTextContent("Dezembro de 2026");
  });
});

describe("Tela inicial: limite de uso da API", () => {
  it("mostra um aviso só quando as consultas são recusadas juntas", async () => {
    const MUITAS_ACOES = "Muitas ações em pouco tempo. Aguarde um minuto e tente de novo.";
    const erro = vi.spyOn(toast, "error");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(listarTransacoes).mockRejectedValue(erroDaApi(429, MUITAS_ACOES));
    vi.mocked(listarComprasParceladas).mockRejectedValue(erroDaApi(429, MUITAS_ACOES));
    vi.mocked(consultarCartoes).mockRejectedValue(erroDaApi(429, MUITAS_ACOES));
    render(
      <MemoryRouter>
        <RelatorioFinanceiro />
      </MemoryRouter>,
    );

    await vi.waitFor(() => expect(erro).toHaveBeenCalledTimes(3));
    // O mesmo id faz cada aviso substituir o anterior na tela.
    for (const chamada of erro.mock.calls) expect(chamada).toEqual([MUITAS_ACOES, { id: MUITAS_ACOES }]);
    vi.mocked(console.error).mockRestore();
  });
});
