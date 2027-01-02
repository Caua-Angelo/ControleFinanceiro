import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Link, MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import RelatorioFinanceiro from "./index";
import Layout from "../Components/layout";
import { alterarTransacao, criarTransacao, excluirTransacoes, listarTransacoes } from "../Services/TransacaoService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { consultarCategoria } from "../Services/CategoriaService";
import { listarMetas } from "../Services/MetaService";
import { definirOrcamentos, listarOrcamentos } from "../Services/OrcamentoService";
import { listarRecorrencias } from "../Services/RecorrenciaService";
import { getUsuarioLogado } from "../Services/UsuarioService";
import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { baixarArquivo } from "../Utils/baixarArquivo";
import { gerarExcel } from "../Utils/exportarExcel";
import { formatarValor } from "../Utils/formatarValor";
import { guardarUltimosDados, lerUltimosDados } from "../Utils/ultimosDados";
import { entrarNaConta } from "../test/sessao";
import { esperarGraficos, escolherEmMaisAcoes, escolherTipo, excluirSegurando, filtroDeTipo } from "../test/interacoes";
import { simularCelular } from "../test/tela";

vi.mock("../Utils/baixarArquivo", () => ({ baixarArquivo: vi.fn() }));
vi.mock("../Utils/exportarExcel", () => ({ gerarExcel: vi.fn().mockResolvedValue(new Blob()) }));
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
vi.mock("../Services/RecorrenciaService", () => ({
  listarRecorrencias: vi.fn().mockResolvedValue([
    {
      id: 1,
      descricao: "Academia",
      valor: 90,
      tipo: 2,
      categoriaId: 1,
      categoriaDescricao: "Categoria",
      cartaoId: null,
      cartaoNome: null,
      diaDoMes: 5,
      proximaData: "2027-01-05",
      mesFinal: null,
      situacao: "ativa",
    },
  ]),
}));
vi.mock("../Services/CartaoService", () => ({ consultarCartoes: vi.fn() }));
vi.mock("../Services/VersaoService", () => ({ buscarCommitDaApi: vi.fn().mockRejectedValue(new Error("404")) }));
vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn().mockResolvedValue([{ id: 1, descricao: "Categoria", finalidade: 1 }]) }));
vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn().mockResolvedValue({ id: 1, nome: "Cauã", dataNascimento: "1996-01-01", email: "teste@exemplo.test" }) }));

type Transacao = TransacaoResponse & { cartaoId?: number | null };

const base = { usuarioId: 1, usuarioNome: "Cauã", categoriaId: 1, categoriaDescricao: "Categoria" };

// Hoje: 20/12/2026.
const transacoes: Transacao[] = [
  { ...base, id: 1, descricao: "Salário", valor: 6200, tipo: 1, finalidadeCategoria: Finalidade.Receita, data: "2026-12-05T00:00:00" },
  { ...base, id: 2, descricao: "Mercado", valor: 700, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-12-09T00:00:00" },
  { ...base, id: 3, descricao: "Aluguel", valor: 1800, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-12-10T00:00:00" },
  // Despesa antiga com categoria de investimento: aparece como Investimento.
  { ...base, id: 4, descricao: "Tesouro Selic", valor: 500, tipo: 2, finalidadeCategoria: Finalidade.Investimento, data: "2026-12-20T00:00:00" },
  { ...base, id: 5, descricao: "Jantar", valor: 210.15, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-12-12T00:00:00", cartaoId: 10 },
];

const compras: CompraParceladaResponse[] = [
  {
    id: 1,
    descricao: "Notebook",
    valorTotal: 2000,
    quantidadeParcelas: 2,
    dataCompra: "2026-12-03T00:00:00",
    cartaoId: 10,
    categoriaId: 1,
    parcelas: [
      { id: 11, numero: 1, valor: 1000, dataVencimento: "2026-12-10T00:00:00", paga: false },
      { id: 12, numero: 2, valor: 1000, dataVencimento: "2027-01-10T00:00:00", paga: false },
    ],
  },
];

const cartoes: CartaoResponse[] = [{ id: 10, nome: "Nubank", imagem: "nubank.png", diaFechamento: 28, diaVencimento: 5 }];

function Endereco() {
  const local = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <p data-testid="endereco">{local.pathname + local.search}</p>
      <button onClick={() => navigate(-1)}>Voltar do navegador</button>
      <Link to="/">Logo</Link>
    </>
  );
}

async function renderizar(rota = "/") {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route path="/" element={<RelatorioFinanceiro />} />
        <Route path="/cartao" element={<p>Tela de Cartões</p>} />
      </Routes>
      <Endereco />
    </MemoryRouter>,
  );
  await screen.findByRole("tab", { name: /^Cartões · / });
  await esperarGraficos();
  return user;
}

/** O Resumo dentro do layout do site, com o cabeçalho e o menu de baixo. */
async function abrirComCabecalho(rota: string) {
  render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<RelatorioFinanceiro />} />
          <Route path="perfil" element={<p>Tela de Perfil</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
  await esperarGraficos();
}

const dia = (data: string) => document.querySelector(`[data-data="${data}"]`) as HTMLElement;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 20, 12, 0, 0));
  vi.mocked(listarTransacoes).mockResolvedValue(transacoes);
  vi.mocked(listarComprasParceladas).mockResolvedValue(compras);
  vi.mocked(consultarCartoes).mockResolvedValue(cartoes);
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("Resumo com abas", () => {
  it("põe as abas dentro do cabeçalho e o mês e os filtros na faixa do conteúdo, com as cores do modo escuro também no modo claro", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<RelatorioFinanceiro />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    await screen.findByRole("tab", { name: /^Cartões · / });
    await esperarGraficos();

    const cabecalho = screen.getByRole("banner");
    const barra = screen.getByTestId("barra-do-resumo");
    expect(cabecalho).toContainElement(barra);
    expect(within(barra).getByRole("tablist", { name: "Seções do resumo" })).toBeInTheDocument();
    expect(within(cabecalho).getByRole("button", { name: "Esconder valores" })).toBeInTheDocument();
    expect(within(cabecalho).getByRole("button", { name: "Sua conta" })).toBeInTheDocument();
    const faixa = screen.getByTestId("faixa-do-mes");
    expect(screen.getByRole("main")).toContainElement(faixa);
    expect(faixa).toContainElement(document.getElementById("select-mes"));
    expect(faixa).toContainElement(filtroDeTipo());
    expect(faixa.querySelector("[data-tema=escuro]")).toBeInTheDocument();
    // O conteúdo da aba continua no main, e a aba aponta para ele.
    expect(screen.getByRole("main")).toContainElement(screen.getByRole("tabpanel"));
    expect(screen.getByRole("main")).not.toContainElement(barra);
    expect(barra).toHaveAttribute("data-tema", "escuro");
    expect(document.documentElement).not.toHaveAttribute("data-tema", "escuro");

    // Trocar de aba pelo cabeçalho troca o conteúdo da página.
    await user.click(within(barra).getByRole("tab", { name: "Análise" }));
    // A troca espera a aba baixar, por isso o find.
    expect(await within(barra).findByRole("tab", { name: "Análise", selected: true })).toBeInTheDocument();
    expect(await screen.findByRole("tabpanel")).toHaveAttribute("id", within(barra).getByRole("tab", { name: "Análise" }).getAttribute("aria-controls"));
  });

  it("abre a Análise pela URL, com o botão de período no lugar dos filtros", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue([
      ...transacoes,
      { ...base, id: 90, descricao: "Mercado", valor: 300, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-06-09T00:00:00" },
    ]);
    const user = await renderizar("/?aba=analise");

    expect(screen.getByRole("tab", { name: "Análise" })).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByText("nos últimos 6 meses completos, sem contar dezembro")).toBeInTheDocument();
    expect(filtroDeTipo()).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Limpar filtros" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Período da análise: jun/26 a nov/26" }));
    await user.click(screen.getByRole("button", { name: "3m" }));
    expect(screen.getByText("nos últimos 3 meses completos, sem contar dezembro")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tudo" }));
    expect(screen.getByRole("button", { name: "Período da análise: jun/26 a nov/26" })).toBeInTheDocument();

    // Escolher dezembro, que ainda não acabou.
    await user.click(document.getElementById("analise-ate")!);
    await user.click(within(screen.getByRole("dialog", { name: "Escolher mês e ano" })).getByRole("button", { name: "dezembro de 2026" }));
    expect(screen.getByRole("button", { name: "Sobre o mês atual nas médias" })).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Visão geral" }));
    expect(filtroDeTipo()).toBeInTheDocument();
  });

  it("abre os Investimentos pela URL, com um período só deles, que vai ao futuro", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue([
      ...transacoes,
      { ...base, id: 91, descricao: "PETR4", valor: 12, tipo: 1, categoriaDescricao: "Rendimentos", finalidadeCategoria: Finalidade.Receita, data: "2027-01-04T00:00:00" },
    ]);
    const user = await renderizar("/?aba=investimentos");

    expect(screen.getByRole("tab", { name: "Investimentos" })).toHaveAttribute("aria-selected", "true");
    expect(document.title).toContain("Investimentos");
    const mes = screen.getByRole("slider", { name: "Mês dos proventos" });
    expect(mes).toHaveAttribute("aria-valuemax", "12");
    expect(filtroDeTipo()).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Período dos investimentos: jun/26 a jun/27" }));
    await user.click(screen.getByRole("button", { name: "3m" }));
    expect(screen.getByRole("slider", { name: "Mês dos proventos" })).toHaveAttribute("aria-valuemax", "6");
    await user.click(screen.getByRole("button", { name: "Tudo" }));
    expect(screen.getByRole("button", { name: "Período dos investimentos: dez/26 a jan/27" })).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Análise" }));
    expect(screen.getByRole("button", { name: "Período da análise: jun/26 a nov/26" })).toBeInTheDocument();
  });

  it("no celular, as abas são os links do menu de baixo, e o + cadastra sem sair da aba", async () => {
    simularCelular();
    const user = userEvent.setup();
    await abrirComCabecalho("/?aba=analise");
    const menu = within(screen.getByRole("navigation", { name: "Menu principal" }));

    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.queryByRole("tabpanel")).not.toBeInTheDocument();
    expect(menu.getByRole("link", { current: "page" })).toHaveTextContent("Análise");

    await user.click(menu.getByRole("button", { name: "Nova transação" }));
    const modal = await screen.findByRole("dialog", { name: "Nova transação" });
    await user.click(within(modal).getByRole("button", { name: /fechar/i }));
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(menu.getByRole("link", { current: "page" })).toHaveTextContent("Análise");

    await user.click(menu.getByRole("link", { name: "Geral" }));
    expect(await screen.findByTestId("calendario-lista")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "+ Nova transação" })).not.toBeInTheDocument();
    expect(screen.getByTestId("faixa-do-mes")).toContainElement(screen.getByRole("button", { name: "Mais ações" }));
  });

  it("passar pelo Perfil mantém o mês ao voltar por uma aba; o logo volta ao mês corrente", async () => {
    const user = userEvent.setup();
    await abrirComCabecalho("/?mes=2026-11&fatura=2026-10");
    const irAoPerfil = async () => {
      await user.click(screen.getByRole("button", { name: "Sua conta" }));
      await user.click(screen.getByRole("link", { name: "Perfil" }));
      await screen.findByText("Tela de Perfil");
    };

    await irAoPerfil();
    await user.click(screen.getByRole("link", { name: "Transações" }));
    expect(await screen.findByRole("tab", { name: "Transações", selected: true })).toBeInTheDocument();
    expect(document.getElementById("select-mes")).toHaveTextContent("Novembro de 2026");
    await user.click(screen.getByRole("tab", { name: /^Cartões/ }));
    expect((await screen.findAllByText(/outubro de 2026/i)).length).toBeGreaterThan(0);

    await irAoPerfil();
    await user.click(screen.getByRole("link", { name: "Octapod" }));
    await vi.waitFor(() => expect(document.getElementById("select-mes")).toHaveTextContent("Dezembro de 2026"));
    await irAoPerfil();
    await user.click(screen.getByRole("link", { name: "Transações" }));
    await vi.waitFor(() => expect(document.getElementById("select-mes")).toHaveTextContent("Dezembro de 2026"));
  });

  // O atalho fica na barra de cima (layout.tsx), que não faz parte desta página.
  it("não mostra Versão entre os filtros da Visão geral", async () => {
    await renderizar();

    expect(screen.queryByRole("link", { name: "Versão" })).not.toBeInTheDocument();
  });

  it("abre na Visão geral, com o total da fatura sem centavos na aba Cartões", async () => {
    await renderizar();

    expect(screen.getByRole("tab", { name: "Visão geral" })).toHaveAttribute("aria-selected", "true");
    // Fatura de dezembro: Jantar 210,15 + parcela do notebook 1.000.
    expect(screen.getByRole("tab", { name: /^Cartões/ }).textContent?.replace(/\s/g, " ")).toBe("Cartões · R$ 1.210");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", "aba-visao-geral");
  });

  it("parcela paga continua na fatura: o mesmo total na aba e no card, e o calendário mostra o que falta", async () => {
    vi.mocked(listarComprasParceladas).mockResolvedValue([{ ...compras[0], parcelas: compras[0].parcelas.map((p) => ({ ...p, paga: true })) }]);
    const user = await renderizar();

    expect(screen.getByRole("tab", { name: /^Cartões/ }).textContent?.replace(/\s/g, " ")).toBe("Cartões · R$ 1.210");
    expect(within(dia("2026-12-07")).getByText(/Faltam R\$\s210,15/)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /^Cartões/ }));
    await esperarGraficos();
    expect(screen.getByTestId("total-fatura")).toHaveTextContent(/R\$\s1\.210,15/);
    expect(screen.getByTestId("total-pago-fatura")).toHaveTextContent(/R\$\s1\.000,00 em parcelas já pagas/);
  });

  it("abre direto na aba da URL e guarda a aba escolhida na URL", async () => {
    const user = await renderizar("/?aba=cartoes");

    expect(screen.getByRole("tab", { name: /^Cartões/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("heading", { name: "Fatura do mês" })).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Transações" }));
    expect(screen.getByTestId("endereco")).toHaveTextContent("/?aba=transacoes");

    await user.click(screen.getByRole("tab", { name: "Visão geral" }));
    expect(screen.getByTestId("endereco")).toHaveTextContent(/^\/$/);
  });

  it("troca de aba pelo teclado com as setas", async () => {
    const user = await renderizar();

    screen.getByRole("tab", { name: "Visão geral" }).focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Transações" })).toHaveFocus();
    expect(screen.queryByTestId("calendario")).not.toBeInTheDocument();
  });

  it("tem cinco abas e o link antigo da aba Evolução cai na Visão geral", async () => {
    await renderizar("/?aba=evolucao");

    expect(screen.getAllByRole("tab").map((aba) => aba.textContent?.replace(/\s/g, " "))).toEqual(["Visão geral", "Transações", "Cartões · R$ 1.210", "Análise", "Investimentos"]);
    expect(screen.getByRole("tab", { name: "Visão geral" })).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByRole("tab", { name: "Evolução" })).not.toBeInTheDocument();
  });

  it("abre o gráfico expandido pela linha dos gastos: clicar num mês troca o Período e mostra a caixinha com o modal aberto", async () => {
    const user = await renderizar();

    await user.click(within(screen.getByTestId("linha-dos-gastos")).getByRole("button", { name: "Ver o gráfico maior" }));
    await esperarGraficos();
    const modal = screen.getByRole("dialog", { name: "Evolução financeira" });
    expect(within(modal).getByRole("heading", { name: "Evolução financeira" })).toBeInTheDocument();

    within(within(modal).getByTestId("meses-evolucao")).getByRole("button", { name: "Ver novembro de 2026" }).focus();
    await user.keyboard("{Enter}");

    expect(document.getElementById("select-mes")).toHaveTextContent("Novembro de 2026");
    expect(within(modal).getByRole("dialog", { name: /novembro de 2026/i })).toHaveTextContent("Receitas");

    // Primeiro Esc fecha só a caixinha; o segundo fecha o modal e devolve o foco ao botão de expandir.
    await user.keyboard("{Escape}");
    expect(screen.queryByTestId("caixa-mes")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Evolução financeira" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Evolução financeira" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver o gráfico maior" })).toHaveFocus();
  });

  it("com o seletor do De aberto, o Esc fecha só o seletor e o modal continua aberto", async () => {
    const user = await renderizar();
    await user.click(screen.getByRole("button", { name: "Ver o gráfico maior" }));
    await esperarGraficos();

    await user.click(document.getElementById("evolucao-de") as HTMLElement);
    expect(screen.getByRole("dialog", { name: "Escolher mês e ano" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Escolher mês e ano" })).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Evolução financeira" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Evolução financeira" })).not.toBeInTheDocument();
  });

  it("o período do gráfico expandido é livre e não muda a linha dos gastos", async () => {
    const user = await renderizar();
    expect(screen.getByRole("button", { name: "Período da linha dos gastos: jul/26 a jan/27" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Ver o gráfico maior" }));
    await esperarGraficos();
    const modal = () => screen.getByRole("dialog", { name: "Evolução financeira" });
    const colunas = () => within(within(modal()).getByTestId("meses-evolucao")).getAllByRole("button");
    // Abre com os meses da linha dos gastos: julho/2026 até janeiro/2027 (última parcela futura).
    expect(within(modal()).getByRole("button", { name: "6m" })).toHaveAttribute("aria-pressed", "true");
    expect(colunas()).toHaveLength(7);

    await user.click(within(modal()).getByRole("button", { name: "24m" }));
    expect(within(modal()).getByRole("button", { name: "24m" })).toHaveAttribute("aria-pressed", "true");
    expect(colunas()).toHaveLength(25);

    // De: janeiro de 2024 (três anos atrás) pelo seletor de mês; Até: dezembro de 2026.
    await user.click(document.getElementById("evolucao-de") as HTMLElement);
    const painel = screen.getByRole("dialog", { name: "Escolher mês e ano" });
    await user.click(within(painel).getByRole("button", { name: "Ano anterior" }));
    await user.click(within(painel).getByRole("button", { name: "janeiro de 2024" }));
    await user.click(document.getElementById("evolucao-ate") as HTMLElement);
    // O Até estava em janeiro/2027: volta um ano no painel.
    await user.click(within(screen.getByRole("dialog", { name: "Escolher mês e ano" })).getByRole("button", { name: "Ano anterior" }));
    await user.click(within(screen.getByRole("dialog", { name: "Escolher mês e ano" })).getByRole("button", { name: "dezembro de 2026" }));
    expect(colunas()).toHaveLength(36);
    expect(within(modal()).queryByRole("button", { name: "24m", pressed: true })).not.toBeInTheDocument();

    await user.click(within(modal()).getByRole("button", { name: "Tudo" }));
    // Primeiro lançamento em dezembro/2026 e última parcela em janeiro/2027.
    expect(colunas()).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Fechar gráfico expandido" }));
    expect(screen.getByRole("button", { name: "Período da linha dos gastos: jul/26 a jan/27" })).toBeInTheDocument();
  });

  it("mostra na Visão geral os totais com o % da receita, o calendário e a coluna lateral", async () => {
    await renderizar();

    // Despesas: 700 + 1.800 + 210,15 (cartão) + 1.000 (parcela) = 3.710,15 → 60% de 6.200.
    for (const [parte, percentual] of [["gasto", "60%"], ["investido", "8%"], ["sobrou", "32%"]]) expect(screen.getByRole("button", { name: new RegExp(`^${percentual} ${parte}: `) })).toBeInTheDocument();
    expect(screen.getByTestId("valor-saldo")).toHaveTextContent(/^R\$\s1\.989,85$/);

    const grade = screen.getByTestId("grade-visao-geral");
    expect(grade).toContainElement(screen.getByTestId("calendario"));
    expect(grade).toContainElement(screen.getByTestId("coluna-lateral"));
    // 70% para a receita e o calendário, 30% para a coluna lateral.
    expect(grade).toHaveClass("xl:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]");
    expect(screen.getByTestId("para-onde-foi").compareDocumentPosition(screen.getByTestId("calendario"))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    const cards = [...screen.getByTestId("coluna-lateral").children];
    expect(cards[0]).toContainElement(screen.getByTestId("linha-dos-gastos"));
    expect(cards.slice(1).map((entrada) => entrada.firstElementChild?.getAttribute("data-testid"))).toEqual(["gastos-por-categoria", "card-metas"]);
    expect(screen.queryByRole("heading", { name: /^Evolução/ })).not.toBeInTheDocument();
    // A fatura fica na aba Cartões, e as transações, na aba Transações.
    expect(screen.queryByRole("heading", { name: /^(Fatura|Últimas transações)/ })).not.toBeInTheDocument();

    // Calendário de dezembro: hoje marcado, investimento em azul e compra parcelada no dia da compra.
    expect(dia("2026-12-20")).toHaveAttribute("aria-current", "date");
    expect(within(dia("2026-12-20")).getByText("Tesouro Selic").closest("[data-tipo]")).toHaveAttribute("data-tipo", "investimento");
    expect(within(dia("2026-12-03")).getByText("Notebook (2x)").closest("[data-tipo]")).toHaveAttribute("data-tipo", "cartao");
    expect(within(screen.getByTestId("lista-do-dia")).getByText("Investimento")).toBeInTheDocument();
  });

  it("a linha dos gastos tem o mesmo valor do total de Despesas e segue o Período", async () => {
    const user = await renderizar();
    const confere = (mes: string) =>
      expect(screen.getByRole("slider", { name: `Gastos de ${mes}` }).getAttribute("aria-valuetext")).toContain(screen.getByTestId("valor-despesas").textContent!);
    confere("dezembro de 2026");

    await escolherTipo(user, "Despesas");
    confere("dezembro de 2026");
    expect(screen.queryByTestId("barra-receita")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    await user.click(screen.getByRole("button", { name: /próximo mês/i }));
    confere("janeiro de 2027");
    expect(document.getElementById("select-mes")).toHaveTextContent("Janeiro de 2027");
  });

  it("o limite do total em % aparece no card, segue o Período e some com filtro de tipo e em todos os meses", async () => {
    vi.mocked(listarOrcamentos).mockResolvedValueOnce([{ categoriaId: null, valor: null, percentual: 70 }]);
    const user = await renderizar();
    // 70% de 6.200 = 4.340, menos 3.710,15 de despesas.
    expect(await screen.findByTestId("limite-total")).toHaveTextContent(/70% da receita \(R\$\s4\.340,00\)\. Ainda dá para gastar R\$\s629,85\./);
    expect(screen.getByTestId("marca-limite")).toHaveStyle({ left: "70%" });

    await escolherTipo(user, "Despesas");
    expect(screen.queryByTestId("limite-total")).not.toBeInTheDocument();

    // Janeiro ainda não tem receita, e a de dezembro não vale para ele.
    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    await user.click(screen.getByRole("button", { name: /próximo mês/i }));
    expect(screen.getByTestId("limite-total")).toHaveTextContent(/^Seu limite de gastos é 70% da receita\. O valor em reais aparece quando você adicionar uma receita\.$/);
    expect(screen.queryByTestId("marca-limite")).not.toBeInTheDocument();
  });

  it("Definir limites abre a janela, e salvar atualiza o resumo e os gastos por categoria", async () => {
    vi.mocked(definirOrcamentos).mockImplementationOnce(async (novos) => novos);
    const user = await renderizar();
    await user.click(await screen.findByRole("button", { name: "Definir limites" }));
    const janela = within(await screen.findByRole("dialog", { name: "Limites de gasto" }));
    await user.type(janela.getByLabelText("Total de gastos"), "50");
    await user.type(janela.getByLabelText("Categoria"), "10");
    expect(janela.getByText(/R\$\s620,00 pela receita de dez/)).toBeInTheDocument();
    await user.click(janela.getByRole("button", { name: "Salvar limites" }));

    expect(await screen.findByTestId("limite-total")).toHaveTextContent(/50% da receita.*Você passou R\$\s610,15 do limite\./);
    expect(within(screen.getByTestId("gastos-por-categoria")).getByText("Categoria").closest("li")).toHaveTextContent(/Limite de R\$\s620,00Passou R\$\s3\.090,15/);
  });

  it("o limite da categoria segue o Período, soma igual ao total de Despesas e ignora o filtro de tipo", async () => {
    const categorias = [{ id: 1, descricao: "Casa", finalidade: Finalidade.Despesa }];
    vi.mocked(consultarCategoria).mockResolvedValueOnce(categorias);
    vi.mocked(listarOrcamentos).mockResolvedValueOnce([{ categoriaId: 1, valor: 5000, percentual: null }]);
    const user = await renderizar();
    const card = within(screen.getByTestId("gastos-por-categoria"));
    const casa = (await card.findByText("Casa")).closest("li");

    // Mercado, Aluguel, Jantar e a parcela do Notebook; o Tesouro Selic é investimento.
    expect(casa).toHaveTextContent(/R\$\s3\.710,15100%Limite de R\$\s5\.000,00Restam R\$\s1\.289,85/);
    expect(screen.getAllByText(/^R\$\s3\.710,15$/).length).toBeGreaterThan(1);

    await escolherTipo(user, "Receitas");
    expect(casa).toHaveTextContent(/R\$\s3\.710,15/);

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    await user.click(screen.getByRole("button", { name: /próximo mês/i }));
    expect(casa).toHaveTextContent(/R\$\s1\.000,00100%Limite de R\$\s5\.000,00Restam R\$\s4\.000,00/);
  });

  it("os gastos por categoria seguem o Período, somam igual ao total de Despesas e ignoram o filtro de tipo", async () => {
    const user = await renderizar();
    const card = within(screen.getByTestId("gastos-por-categoria"));

    // Mercado, Aluguel, Jantar (cartão) e a parcela do Notebook; o Tesouro Selic é investimento.
    expect(await card.findByRole("listitem")).toHaveTextContent(/^CategoriaR\$\s3\.710,15100%$/);

    // O modal traz as compras no cartão e a parcela do mês, sem o investimento.
    await user.click(card.getByRole("button", { name: /^Categoria/ }));
    const gastos = within(screen.getByRole("dialog", { name: "Categoria" })).getAllByRole("listitem");
    expect(gastos.map((gasto) => gasto.textContent)).toEqual([
      expect.stringMatching(/^Aluguel10\/12\/26R\$\s1\.800,00$/),
      expect.stringMatching(/^NotebookParcela 1 de 2 · vence 10\/12\/26 · NubankR\$\s1\.000,00$/),
      expect.stringMatching(/^Mercado09\/12\/26R\$\s700,00$/),
      expect.stringMatching(/^Jantar12\/12\/26 · NubankR\$\s210,15$/),
    ]);
    await user.keyboard("{Escape}");

    await escolherTipo(user, "Receitas");
    expect(card.getByRole("listitem")).toHaveTextContent(/R\$\s3\.710,15/);

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    await user.click(screen.getByRole("button", { name: /próximo mês/i }));
    expect(card.getByText("jan/27")).toBeInTheDocument();
    expect(card.getByRole("listitem")).toHaveTextContent(/R\$\s1\.000,00/);
  });

  it("as metas ficam abaixo dos gastos por categoria e não mudam com o Período nem com o tipo", async () => {
    vi.mocked(listarMetas).mockResolvedValueOnce([{ id: 1, nome: "Viagem", valor: 2000, guardado: 600, prazo: null, desde: "2026-12-01" }]);
    const user = await renderizar();
    await screen.findByRole("listitem", { name: "Viagem" });
    const card = screen.getByTestId("card-metas");
    const antes = card.textContent;
    expect(screen.getByTestId("gastos-por-categoria").compareDocumentPosition(card)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

    await escolherTipo(user, "Receitas");
    await user.click(screen.getByRole("button", { name: /próximo mês/i }));

    expect(screen.getByTestId("card-metas").textContent).toBe(antes);
    expect(antes).toMatch(/30% · faltam/);
    // A previsão é o Saldo final de dezembro, limitada ao que falta na meta.
    expect(antes).toMatch(/Dezembro até agora: R\$\s1\.989,85/i);
    expect(antes).toMatch(/\+ R\$\s1\.400,00 se dezembro terminar assim/);
  });

  it("sem as compras parceladas, as metas avisam em vez de mostrar uma conta errada", async () => {
    vi.mocked(listarMetas).mockResolvedValueOnce([{ id: 1, nome: "Viagem", valor: 2000, guardado: 600, prazo: null, desde: "2026-12-01" }]);
    vi.mocked(listarComprasParceladas).mockRejectedValueOnce(new Error("falhou"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    await renderizar();

    expect(await screen.findByText(/Não foi possível calcular as metas/)).toBeInTheDocument();
    expect(screen.queryByRole("listitem", { name: "Viagem" })).not.toBeInTheDocument();
  });

  it("Exportar começa no mês da tela e leva os mesmos totais, mesmo com filtro de tipo", async () => {
    const user = await renderizar();
    const naTela = (id: string) => screen.getByTestId(`valor-${id}`).textContent;
    const esperado = ["receitas", "despesas", "investimentos", "saldo"].map(naTela);
    await escolherTipo(user, "Receitas");

    await escolherEmMaisAcoes(user, "Baixar Excel ou PDF");
    expect(await screen.findByLabelText("Qual mês")).toHaveValue("2026-12");
    await user.click(screen.getByRole("button", { name: "Baixar" }));

    await vi.waitFor(() => expect(baixarArquivo).toHaveBeenCalled());
    const { totais } = vi.mocked(gerarExcel).mock.calls[0][0];
    expect([totais.receitas, totais.despesas, totais.investimentos, totais.saldo].map((valor) => formatarValor(valor))).toEqual(esperado);
  });

  it("Imposto de renda abre a tela do resumo do ano", async () => {
    const user = await renderizar();

    await escolherEmMaisAcoes(user, "Imposto de renda");

    expect(screen.getByTestId("endereco")).toHaveTextContent("/imposto-de-renda");
  });

  it("o filtro de tipo da barra também vale para o calendário", async () => {
    const user = await renderizar();

    await escolherTipo(user, "Receitas");

    expect(within(dia("2026-12-05")).getByText("Salário")).toBeInTheDocument();
    expect(within(dia("2026-12-09")).queryByText("Mercado")).not.toBeInTheDocument();
    expect(within(dia("2026-12-03")).queryByText("Notebook (2x)")).not.toBeInTheDocument();
  });

  it("a aba Transações é a tela única de transações do mês", async () => {
    const user = await renderizar();

    await user.click(screen.getByRole("tab", { name: "Transações" }));

    expect(screen.getByRole("tab", { name: "Transações" })).toHaveAttribute("aria-selected", "true");
    const painel = screen.getByRole("tabpanel");
    expect(await within(painel).findByRole("heading", { level: 2, name: "Transações" })).toBeInTheDocument();
    for (const descricao of ["Salário", "Mercado", "Aluguel", "Tesouro Selic", "Jantar"]) {
      expect((await within(painel).findAllByText(descricao)).length).toBeGreaterThan(0);
    }
    // Compra parcelada com parcela vencendo em dezembro.
    expect(within(painel).getAllByText("Notebook").length).toBeGreaterThan(0);
    // Sem o atalho para a página antiga; o cadastro fica no modal.
    expect(screen.queryByRole("button", { name: /^Gerenciar transações/ })).not.toBeInTheDocument();
    expect(within(painel).getByRole("button", { name: "+ Nova transação" })).toBeInTheDocument();
  });

  it("a aba Transações segue o tipo da barra e guarda o seletor em ?lista=", async () => {
    const user = await renderizar("/?aba=transacoes");
    const painel = screen.getByRole("tabpanel");
    expect((await within(painel).findAllByText("Mercado")).length).toBeGreaterThan(0);

    await escolherTipo(user, "Receitas");
    expect(within(painel).getAllByText("Salário").length).toBeGreaterThan(0);
    expect(within(painel).queryByText("Mercado")).not.toBeInTheDocument();

    await user.click(within(painel).getByRole("button", { name: "Parceladas" }));
    expect(screen.getByTestId("endereco")).toHaveTextContent("lista=parceladas");
  });

  it("Recorrentes fica guardada em ?lista=recorrentes e abre direto pela URL", async () => {
    const user = await renderizar("/?aba=transacoes");
    await user.click(screen.getByRole("button", { name: "Todo mês" }));

    expect(screen.getByTestId("endereco")).toHaveTextContent("lista=recorrentes");
    expect(await screen.findByText("Academia")).toBeInTheDocument();
    cleanup();

    await renderizar("/?aba=transacoes&lista=recorrentes");
    expect(await screen.findByText("Academia")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Todo mês" })).toHaveAttribute("aria-pressed", "true");
  });

  it("a aba Transações vazia mostra uma mensagem só", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue([]);
    vi.mocked(listarComprasParceladas).mockResolvedValue([]);
    await renderizar("/?aba=transacoes");

    expect(await screen.findByText("Nenhuma transação encontrada")).toBeInTheDocument();
    expect(screen.queryByText("Nenhuma transação para os filtros escolhidos.")).not.toBeInTheDocument();
  });

  it("mês só com compra parcelada não mostra mensagem de lista vazia na aba Transações", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue([]);
    await renderizar("/?aba=transacoes");

    expect((await screen.findAllByText("Notebook")).length).toBeGreaterThan(0);
    expect(screen.queryByText("Nenhuma transação encontrada")).not.toBeInTheDocument();
    expect(screen.queryByText("Nenhuma transação para os filtros escolhidos.")).not.toBeInTheDocument();
  });

  it("excluir pela aba Transações recarrega o Resumo e atualiza os totais", async () => {
    const user = await renderizar();
    const despesas = () => Number(screen.getByTestId("valor-despesas").textContent!.replace(/[^\d,]/g, "").replace(",", "."));
    const antes = despesas();
    await user.click(screen.getByRole("tab", { name: "Transações" }));
    const painel = screen.getByRole("tabpanel");
    await within(painel).findAllByText("Mercado");

    vi.mocked(excluirTransacoes).mockResolvedValue(undefined as never);
    vi.mocked(listarTransacoes).mockResolvedValue(transacoes.filter((t) => t.descricao !== "Mercado"));
    const linha = within(painel).getAllByText("Mercado")[0].parentElement as HTMLElement;
    await excluirSegurando(within(linha).getByRole("button", { name: "Excluir" }));
    expect(excluirTransacoes).toHaveBeenCalledWith([2]);

    await vi.waitFor(() => expect(within(painel).queryByText("Mercado")).not.toBeInTheDocument());
    await user.click(screen.getByRole("tab", { name: "Visão geral" }));
    await vi.waitFor(() => expect(despesas()).toBeCloseTo(antes - 700));
  });

  it("editar pela aba Transações salva, fecha o modal e recarrega o Resumo", async () => {
    const user = await renderizar();
    const despesas = () => Number(screen.getByTestId("valor-despesas").textContent!.replace(/[^\d,]/g, "").replace(",", "."));
    const antes = despesas();
    await user.click(screen.getByRole("tab", { name: "Transações" }));
    const painel = screen.getByRole("tabpanel");
    await within(painel).findAllByText("Mercado");

    vi.mocked(alterarTransacao).mockResolvedValue(undefined as never);
    vi.mocked(listarTransacoes).mockResolvedValue(transacoes.map((t) => (t.descricao === "Mercado" ? { ...t, valor: 900 } : t)));
    const linha = within(painel).getAllByText("Mercado")[0].parentElement as HTMLElement;
    await user.click(within(linha).getByRole("button", { name: "Editar" }));
    const valor = await screen.findByLabelText(/Valor/, { selector: "#input-valor" });
    await user.clear(valor);
    await user.type(valor, "90000");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => expect(alterarTransacao).toHaveBeenCalledWith(2, expect.objectContaining({ valor: 900 })));
    await vi.waitFor(() => expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument());
    await user.click(screen.getByRole("tab", { name: "Visão geral" }));
    await vi.waitFor(() => expect(despesas()).toBeCloseTo(antes + 200));
  });

  it("Parceladas, na aba Cartões, abre a aba Transações já em Parceladas", async () => {
    const user = await renderizar("/?aba=cartoes");

    await user.click(screen.getByRole("button", { name: /^Ver compras parceladas/ }));

    expect(screen.getByTestId("endereco")).toHaveTextContent("/?aba=transacoes&lista=parceladas");
    expect(await within(screen.getByRole("tabpanel")).findByRole("button", { name: "Parceladas" })).toHaveAttribute("aria-pressed", "true");
  });

  it("na aba Cartões não há faixa do mês, e o mês é o da fatura", async () => {
    const user = await renderizar("/?aba=cartoes");

    expect(document.getElementById("select-mes")).toBeNull();
    expect(document.getElementById("select-mes-fatura")).toBeInTheDocument();
    expect(screen.queryByTestId("faixa-do-mes")).not.toBeInTheDocument();
    expect(filtroDeTipo()).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Limpar filtros" })).not.toBeInTheDocument();
    expect(document.title).toBe("Cartões · Octapod");

    await user.click(screen.getByRole("tab", { name: "Visão geral" }));

    expect(document.getElementById("select-mes")).toBeInTheDocument();
    expect(document.title).toBe("Visão geral · Octapod");
  });

  it("Gerenciar cartões, na aba Cartões, abre a tela de cartões", async () => {
    const user = await renderizar("/?aba=cartoes");

    // "Novembro de 2026": só a primeira letra maiúscula, sem "De" (antes era capitalize).
    const mesDoTitulo = screen.getByTestId("mes-fatura-titulo");
    expect(mesDoTitulo).toHaveClass("first-letter:uppercase");
    expect(mesDoTitulo).not.toHaveClass("capitalize");
    // Área de toque de 40px nos botões da aba Cartões.
    expect(screen.getByRole("button", { name: /^Gerenciar cartões/ })).toHaveClass("alvo-toque");
    expect(screen.getByRole("button", { name: /^Ver compras parceladas/ })).toHaveClass("alvo-toque");

    await user.click(screen.getByRole("button", { name: /^Gerenciar cartões/ }));

    expect(screen.getByText("Tela de Cartões")).toBeInTheDocument();
  });

  it("escolher um mês na linha dos gastos muda o Período e o calendário", async () => {
    const user = await renderizar();

    within(screen.getByTestId("linha-dos-gastos")).getByRole("slider").focus();
    await user.keyboard("{ArrowLeft}");

    expect(document.getElementById("select-mes")).toHaveTextContent("Novembro de 2026");
    expect(dia("2026-11-01")).toBeInTheDocument();
    expect(within(screen.getByTestId("linha-dos-gastos")).getByRole("slider", { name: "Gastos de novembro de 2026" })).toBeInTheDocument();
  });

  it("a linha dos gastos aceita um período antigo, e o gráfico expandido abre nele", async () => {
    const user = await renderizar();
    const linha = () => within(screen.getByTestId("linha-dos-gastos")).getByRole("slider", { name: /^Gastos de/ });
    // Os 6 meses até dezembro, que segue em destaque, e janeiro, que já tem parcela.
    expect(linha()).toHaveAttribute("aria-valuemax", "6");
    expect(linha()).toHaveAccessibleName("Gastos de dezembro de 2026");

    await user.click(screen.getByRole("button", { name: /^Período da linha dos gastos/ }));
    for (const [campo, mes] of [["de", "janeiro de 2026"], ["ate", "março de 2026"]]) {
      await user.click(document.getElementById(`gastos-${campo}`)!);
      // O Até estava em janeiro/2027: volta um ano no painel.
      if (campo === "ate") await user.click(within(screen.getByRole("dialog", { name: "Escolher mês e ano" })).getByRole("button", { name: "Ano anterior" }));
      await user.click(within(screen.getByRole("dialog", { name: "Escolher mês e ano" })).getByRole("button", { name: mes }));
    }
    expect(linha()).toHaveAttribute("aria-valuemax", "2");

    await user.click(screen.getByRole("button", { name: "Ver o gráfico maior" }));
    await esperarGraficos();
    expect(within(screen.getByTestId("meses-evolucao")).getAllByRole("button")).toHaveLength(3);
  });

  it("no celular mostra o calendário como lista por dia", async () => {
    simularCelular();

    await abrirComCabecalho("/");

    expect(screen.queryByTestId("calendario")).not.toBeInTheDocument();
    const dias = within(screen.getByTestId("calendario-lista")).getAllByTestId("dia-lista");
    expect(dias.map((d) => d.querySelector("h3")?.textContent)).toEqual(["qui, 03/12", "sáb, 05/12", "seg, 07/12", "qua, 09/12", "qui, 10/12", "sáb, 12/12", "dom, 20/12Hoje"]);
  });

  it("mostra a fatura no calendário no dia de pagar, sem contar como lançamento", async () => {
    const user = await renderizar();

    // O cartão vence no dia 5, um sábado: a fatura de dezembro é paga na segunda, dia 7.
    expect(within(dia("2026-12-07")).getByText("Fatura Nubank")).toBeInTheDocument();
    expect(within(dia("2026-12-07")).getByText(/1\.210,15/)).toBeInTheDocument();
    expect(within(dia("2026-12-05")).queryByText("Fatura Nubank")).not.toBeInTheDocument();
    expect(dia("2026-12-07")).toHaveAccessibleName(/^7 de dezembro: 1 fatura\..*Fatura Nubank/);

    await escolherTipo(user, "Receitas");
    expect(within(dia("2026-12-07")).queryByText("Fatura Nubank")).not.toBeInTheDocument();
  });
});

describe("Aba Transações com os dados da página", () => {
  const buscas = () => [listarTransacoes, listarComprasParceladas, consultarCartoes].map((buscar) => vi.mocked(buscar).mock.calls.length);
  const zerarBuscas = () => [listarTransacoes, listarComprasParceladas, consultarCartoes, consultarCategoria, getUsuarioLogado].forEach((buscar) => vi.mocked(buscar).mockClear());
  const nova: Transacao = { ...base, id: 77, descricao: "Farmácia", valor: 40, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-12-15T00:00:00" };

  /** Segura a próxima busca de transações até o teste responder. */
  function segurarTransacoes() {
    let responder!: (lista: Transacao[]) => void;
    let falhar!: (erro: Error) => void;
    vi.mocked(listarTransacoes).mockReturnValueOnce(
      new Promise((resolve, reject) => {
        responder = resolve;
        falhar = reject;
      }),
    );
    return { responder, falhar };
  }

  it("mostra a lista na hora e ganha o lançamento feito em outro aparelho, com uma busca de cada tipo", async () => {
    const user = await renderizar();
    zerarBuscas();
    const { responder } = segurarTransacoes();

    await user.click(screen.getByRole("tab", { name: "Transações" }));
    expect(screen.queryByText("Carregando...")).not.toBeInTheDocument();
    expect(screen.getAllByText("Mercado").length).toBeGreaterThan(0);

    responder([...transacoes, nova]);
    expect((await screen.findAllByText("Farmácia")).length).toBeGreaterThan(0);
    expect(buscas()).toEqual([1, 1, 1]);
    expect(consultarCategoria).not.toHaveBeenCalled();
    expect(getUsuarioLogado).not.toHaveBeenCalled();
  });

  it("se a atualização falhar, a lista continua na tela e o aviso aparece", async () => {
    const noConsole = vi.spyOn(console, "error").mockImplementation(() => {});
    const user = await renderizar();
    const { falhar } = segurarTransacoes();

    await user.click(screen.getByRole("tab", { name: "Transações" }));
    falhar(new Error("fora do ar"));

    await vi.waitFor(() => expect(screen.getByText("Não foi possível carregar as transações.")).toBeInTheDocument());
    expect(screen.getAllByText("Mercado").length).toBeGreaterThan(0);
    noConsole.mockRestore();
  });

  it("aberta direto pelo endereço, mostra Carregando e busca uma vez só", async () => {
    const { responder } = segurarTransacoes();
    render(
      <MemoryRouter initialEntries={["/?aba=transacoes"]}>
        <RelatorioFinanceiro />
      </MemoryRouter>,
    );
    expect(screen.getByTestId("contagem")).toHaveTextContent("Carregando...");

    responder(transacoes);
    expect((await screen.findAllByText("Mercado")).length).toBeGreaterThan(0);
    expect(buscas()).toEqual([1, 1, 1]);
  });

  it("uma resposta atrasada não traz de volta a transação excluída", async () => {
    vi.mocked(excluirTransacoes).mockResolvedValue(undefined as never);
    const user = await renderizar();
    const atrasada = segurarTransacoes();
    await user.click(screen.getByRole("tab", { name: "Transações" }));
    vi.mocked(listarTransacoes).mockResolvedValue(transacoes.filter((t) => t.descricao !== "Mercado"));

    const linha = screen.getAllByText("Mercado")[0].parentElement as HTMLElement;
    await excluirSegurando(within(linha).getByRole("button", { name: "Excluir" }));
    expect(excluirTransacoes).toHaveBeenCalledWith([2]);
    await vi.waitFor(() => expect(screen.queryByText("Mercado")).not.toBeInTheDocument());

    atrasada.responder([...transacoes, nova]);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.queryByText("Mercado")).not.toBeInTheDocument();
    expect(screen.queryByText("Farmácia")).not.toBeInTheDocument();
  });

  it("cadastrar pela aba busca cada tipo de dado uma vez", async () => {
    vi.mocked(criarTransacao).mockResolvedValue(undefined as never);
    const user = await renderizar("/?aba=transacoes");
    await user.click(screen.getByRole("button", { name: "+ Nova transação" }));
    const modal = await screen.findByRole("dialog", { name: "Nova transação" });
    await user.type(within(modal).getByLabelText("Descrição"), "Farmácia");
    await user.type(within(modal).getByLabelText("Valor"), "40");
    await user.clear(within(modal).getByLabelText(/Data/));
    await user.type(within(modal).getByLabelText(/Data/), "2026-12-15");
    await user.selectOptions(within(modal).getByLabelText("Tipo"), "despesa");
    await user.click(within(modal).getByRole("button", { name: /^Dinheiro/ }));
    await within(modal).findByRole("option", { name: "Categoria" });
    await user.selectOptions(within(modal).getByLabelText(/Categoria/), "1");
    zerarBuscas();
    vi.mocked(listarTransacoes).mockResolvedValue([...transacoes, nova]);

    await user.click(within(modal).getByRole("button", { name: "Salvar transação" }));

    expect((await screen.findAllByText("Farmácia")).length).toBeGreaterThan(0);
    expect(buscas()).toEqual([1, 1, 1]);
  });

  it("as recorrentes são buscadas de novo quando a atualização das transações chega", async () => {
    const user = await renderizar("/?lista=recorrentes");
    vi.mocked(listarRecorrencias).mockClear();
    const { responder } = segurarTransacoes();

    await user.click(screen.getByRole("tab", { name: "Transações" }));
    expect(await screen.findByText("Academia")).toBeInTheDocument();
    const antes = vi.mocked(listarRecorrencias).mock.calls.length;

    responder(transacoes);
    await vi.waitFor(() => expect(vi.mocked(listarRecorrencias).mock.calls.length).toBe(antes + 1));
  });

  it("se as categorias falharam, avisa na aba e tenta de novo ao abrir", async () => {
    const noConsole = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(consultarCategoria).mockRejectedValue(new Error("fora do ar"));
    const user = await renderizar();

    await user.click(screen.getByRole("tab", { name: "Transações" }));
    await vi.waitFor(() => expect(screen.getByText("Não foi possível carregar as categorias.")).toBeInTheDocument());

    vi.mocked(consultarCategoria).mockResolvedValue([{ id: 1, descricao: "Categoria", finalidade: Finalidade.Despesa }]);
    await user.click(screen.getByRole("tab", { name: "Visão geral" }));
    await user.click(screen.getByRole("tab", { name: "Transações" }));
    expect(await within(screen.getByLabelText("Categoria")).findByRole("option", { name: "Categoria" })).toBeInTheDocument();
    noConsole.mockRestore();
  });
});

describe("Resumo com os últimos dados", () => {
  const meta = { id: 1, nome: "Viagem", valor: 2000, guardado: 600, prazo: null, desde: "2026-12-01" };
  const consultas = [listarTransacoes, listarComprasParceladas, consultarCartoes, consultarCategoria, listarOrcamentos, listarMetas];
  const despesas = () => screen.getByTestId("valor-despesas").textContent!.replace(/\s/g, " ");
  const abrir = (rota = "/") =>
    render(
      <MemoryRouter initialEntries={[rota]}>
        <RelatorioFinanceiro />
      </MemoryRouter>,
    );

  beforeEach(() => {
    vi.mocked(consultarCategoria).mockResolvedValue([{ id: 1, descricao: "Casa", finalidade: Finalidade.Despesa }]);
    vi.mocked(listarOrcamentos).mockResolvedValue([{ categoriaId: 1, valor: 5000, percentual: null }]);
    vi.mocked(listarMetas).mockResolvedValue([meta]);
  });
  afterEach(() => {
    vi.mocked(listarOrcamentos).mockResolvedValue([]);
    vi.mocked(listarMetas).mockResolvedValue([]);
  });

  /** Uma visita completa na conta 1, às 12h de 20/12, que deixa a cópia guardada. */
  async function primeiraVisita() {
    entrarNaConta("1");
    await renderizar();
    await screen.findByRole("listitem", { name: "Viagem" });
    cleanup();
  }

  /** As próximas consultas ficam sem resposta até o teste escolher. */
  function segurarTudo() {
    const pendentes: Array<{ responder: (dados: unknown) => void; falhar: (erro: Error) => void }> = [];
    for (const consulta of consultas) {
      vi.mocked(consulta as () => Promise<unknown>).mockReturnValueOnce(new Promise((responder, falhar) => pendentes.push({ responder, falhar })));
    }
    return pendentes;
  }

  it("a primeira visita espera a API, sem dizer que está atualizando", async () => {
    entrarNaConta("1");
    segurarTudo();
    abrir();

    expect(screen.getByRole("tab", { name: "Cartões" })).toBeInTheDocument();
    expect(screen.queryByText("Atualizando...")).not.toBeInTheDocument();
    expect(screen.getByText("Carregando metas...")).toBeInTheDocument();
  });

  it("busca cada tipo de dado uma vez só ao abrir", async () => {
    await renderizar();
    await screen.findByRole("listitem", { name: "Viagem" });

    expect(consultas.map((consulta) => vi.mocked(consulta).mock.calls.length)).toEqual([1, 1, 1, 1, 1, 1]);
  });

  it("abre na hora com tudo da última visita e troca pelos dados novos quando a API responde", async () => {
    await primeiraVisita();
    const pendentes = segurarTudo();
    abrir();

    // Sem esperar nada: é o primeiro desenho da tela.
    expect(despesas()).toBe("R$ 3.710,15");
    expect(screen.getByRole("tab", { name: /^Cartões · / })).toBeInTheDocument();
    expect(within(screen.getByTestId("gastos-por-categoria")).getByText("Casa").closest("li")).toHaveTextContent(/de R\$\s5\.000,00/);
    expect(screen.getByRole("listitem", { name: "Viagem" })).toBeInTheDocument();
    expect(screen.queryByText(/Carregando/)).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Atualizando...");

    const novos = [transacoes.filter((t) => t.descricao !== "Mercado"), compras, cartoes, [{ id: 1, descricao: "Moradia", finalidade: 1 }], [], [{ ...meta, nome: "Praia" }]];
    pendentes.forEach(({ responder }, indice) => responder(novos[indice]));

    await vi.waitFor(() => expect(despesas()).toBe("R$ 3.010,15"));
    expect(screen.getByRole("listitem", { name: "Praia" })).toBeInTheDocument();
    expect(screen.queryByRole("listitem", { name: "Casa" })).not.toBeInTheDocument();
    // O aviso completa 1 segundo na tela.
    await vi.waitFor(() => expect(screen.getByRole("status")).toBeEmptyDOMElement(), 3000);

    // A resposta nova é a que fica guardada.
    cleanup();
    segurarTudo();
    abrir();
    expect(despesas()).toBe("R$ 3.010,15");
  });

  it("exportar, definir limites e a lista de recorrentes esperam a resposta", async () => {
    await primeiraVisita();
    const pendentes = segurarTudo();
    vi.mocked(listarRecorrencias).mockClear();
    abrir("/?lista=recorrentes");

    const botoes = async () => {
      await userEvent.click(screen.getAllByRole("button", { name: "Mais ações" })[0]);
      return [screen.getByRole("button", { name: "Baixar Excel ou PDF" }), screen.getByRole("button", { name: "Definir limites" })];
    };
    for (const botao of await botoes()) expect(botao).toBeDisabled();
    await userEvent.click(screen.getByRole("tab", { name: "Transações" }));
    expect(listarRecorrencias).not.toHaveBeenCalled();

    const iguais = [transacoes, compras, cartoes, [{ id: 1, descricao: "Casa", finalidade: 1 }], [], [meta]];
    pendentes.forEach(({ responder }, indice) => responder(iguais[indice]));
    expect(await screen.findByText("Academia")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Visão geral" }));
    for (const botao of await botoes()) expect(botao).toBeEnabled();
  });

  it("se a API falhar, os últimos dados continuam na tela, com o dia e a hora deles", async () => {
    await primeiraVisita();
    vi.setSystemTime(new Date(2026, 11, 21, 9, 0, 0));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const pendentes = segurarTudo();
    abrir();
    pendentes.forEach(({ falhar }) => falhar(new Error("fora do ar")));

    await vi.waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Dados de 20/12 às 12:00"), 3000);
    expect(despesas()).toBe("R$ 3.710,15");
    expect(within(screen.getByTestId("gastos-por-categoria")).getByText("Casa").closest("li")).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: "Viagem" })).toBeInTheDocument();
    expect(screen.getByText(/Não foi possível atualizar as metas/)).toBeInTheDocument();
    vi.mocked(console.error).mockRestore();

    // A falha não estraga a cópia.
    cleanup();
    segurarTudo();
    abrir();
    expect(despesas()).toBe("R$ 3.710,15");
  });

  it("uma resposta pela metade não troca a cópia guardada", async () => {
    await primeiraVisita();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(listarTransacoes).mockResolvedValueOnce([]);
    vi.mocked(consultarCartoes).mockRejectedValueOnce(new Error("fora do ar"));
    abrir();
    await vi.waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Dados de"), 3000);
    vi.mocked(console.error).mockRestore();
    cleanup();

    segurarTudo();
    abrir();
    expect(despesas()).toBe("R$ 3.710,15");
  });

  it("outra conta não vê nada da anterior, nem por um instante", async () => {
    await primeiraVisita();
    entrarNaConta("2");
    segurarTudo();
    abrir();

    expect(despesas()).toBe("R$ 0,00");
    expect(screen.queryByText(/Mercado|Viagem|Nubank/)).not.toBeInTheDocument();
    expect(screen.queryByText("Atualizando...")).not.toBeInTheDocument();
  });
});

// Hoje é 20/12/2026: a fatura de dezembro do Nubank venceu no dia 5, um sábado, e foi paga até o dia 7. Janeiro tem uma parcela.
describe("Próxima fatura depois do vencimento", () => {
  const CONTA = { id: 1, nome: "Cauã", dataNascimento: "1996-01-01", email: "teste@exemplo.test", emailConfirmado: true };
  const periodo = () => document.getElementById("select-mes");
  const mesDaFatura = () => screen.getByTestId("mes-fatura-titulo");
  const explicacao = () => screen.queryByText(/já venceram, por isso o site abriu/);
  const preferir = (mostrarProximaFatura?: boolean) => vi.mocked(getUsuarioLogado).mockResolvedValue({ ...CONTA, mostrarProximaFatura });

  beforeEach(() => entrarNaConta("1"));
  afterEach(() => preferir());

  it("com a opção ligada, Visão geral, Transações e Cartões abrem em janeiro e explicam por quê", async () => {
    preferir(true);
    const user = await renderizar();

    await vi.waitFor(() => expect(periodo()).toHaveTextContent("Janeiro de 2027"));
    expect(explicacao()).toHaveTextContent("As faturas de dezembro já venceram, por isso o site abriu em janeiro.");
    expect(screen.getByTestId("valor-despesas")).toHaveTextContent("R$ 1.000,00");
    expect(screen.queryByRole("button", { name: "Limpar filtros" })).not.toBeInTheDocument();
    // Janeiro só tem a parcela da fatura, e ela é um lançamento.
    expect(screen.queryByText("Nenhuma transação para os filtros escolhidos.")).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Transações" }));
    expect(periodo()).toHaveTextContent("Janeiro de 2027");
    expect(explicacao()).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /^Cartões/ }));
    await esperarGraficos();
    expect(mesDaFatura()).toHaveTextContent("janeiro de 2027");
    expect(explicacao()).toBeInTheDocument();

    for (const aba of ["Análise", "Investimentos"]) {
      await user.click(screen.getByRole("tab", { name: aba }));
      expect(explicacao()).not.toBeInTheDocument();
    }
  });

  it("o mês que a pessoa escolhe vale mais, e Limpar volta para o mês da abertura", async () => {
    preferir(true);
    const user = await renderizar();
    await vi.waitFor(() => expect(periodo()).toHaveTextContent("Janeiro de 2027"));

    await user.click(screen.getByRole("button", { name: "Mês anterior" }));
    expect(periodo()).toHaveTextContent("Dezembro de 2026");
    expect(explicacao()).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /^Cartões/ }));
    await esperarGraficos();
    expect(mesDaFatura()).toHaveTextContent("dezembro de 2026");

    await user.click(screen.getByRole("tab", { name: "Visão geral" }));
    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(periodo()).toHaveTextContent("Janeiro de 2027");
  });

  it.each([
    ["desligada", () => preferir(false)],
    ["que a API ainda não conhece", () => preferir()],
    ["que não pôde ser lida", () => vi.mocked(getUsuarioLogado).mockRejectedValue(new Error("fora do ar"))],
  ])("com a opção %s, abre em dezembro", async (_, preparar) => {
    preparar();
    await renderizar();

    expect(periodo()).toHaveTextContent("Dezembro de 2026");
    expect(explicacao()).not.toBeInTheDocument();
  });

  it("no dia de pagar ainda abre em dezembro", async () => {
    vi.setSystemTime(new Date(2026, 11, 7, 12, 0, 0));
    preferir(true);
    await renderizar();
    await vi.waitFor(() => expect(lerUltimosDados("preferencias")).toMatchObject({ mostrarProximaFatura: true }));

    expect(periodo()).toHaveTextContent("Dezembro de 2026");
  });

  it("na visita seguinte já abre em janeiro, sem esperar a API", async () => {
    guardarUltimosDados("preferencias", { mostrarProximaFatura: true }, "1");
    guardarUltimosDados("lancamentos", { transacoes, comprasParceladas: compras, cartoes, pagamentosFatura: [] }, "1");
    vi.mocked(getUsuarioLogado).mockReturnValueOnce(new Promise(() => {}));
    render(
      <MemoryRouter>
        <RelatorioFinanceiro />
      </MemoryRouter>,
    );

    expect(periodo()).toHaveTextContent("Janeiro de 2027");
    await vi.waitFor(() => expect(screen.queryByText("Atualizando...")).not.toBeInTheDocument(), 3000);
  });
});

describe("Histórico do navegador e mês no endereço", () => {
  const periodo = () => document.getElementById("select-mes");
  const endereco = () => screen.getByTestId("endereco").textContent;
  const abaAtiva = () => screen.getByRole("tab", { selected: true });

  it("Voltar abre a aba anterior, com o mesmo mês", async () => {
    const user = await renderizar();
    await user.click(screen.getByRole("button", { name: "Mês anterior" }));
    await user.click(screen.getByRole("button", { name: "Mês anterior" }));
    await user.click(screen.getByRole("tab", { name: /^Cartões/ }));
    await user.click(screen.getByRole("tab", { name: "Transações" }));

    await user.click(screen.getByRole("button", { name: "Voltar do navegador" }));
    expect(abaAtiva()).toHaveTextContent("Cartões");
    // Os dois meses escolhidos não viraram passos do Voltar.
    await user.click(screen.getByRole("button", { name: "Voltar do navegador" }));
    expect(abaAtiva()).toHaveTextContent("Visão geral");
    expect(periodo()).toHaveTextContent("Outubro de 2026");
  });

  it("guarda o mês no endereço, atualizar mantém, e Limpar e o logo voltam ao mês corrente", async () => {
    const user = await renderizar();
    await user.click(screen.getByRole("button", { name: "Mês anterior" }));
    expect(endereco()).toBe("/?mes=2026-11&fatura=2026-11");

    cleanup();
    const outro = await renderizar("/?mes=2026-11&fatura=2026-11");
    expect(periodo()).toHaveTextContent("Novembro de 2026");
    await outro.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(periodo()).toHaveTextContent("Dezembro de 2026");

    await outro.click(screen.getByRole("button", { name: "Mês anterior" }));
    await outro.click(screen.getByRole("link", { name: "Logo" }));
    expect(periodo()).toHaveTextContent("Dezembro de 2026");
  });

  it("guarda o período da Análise no endereço, e atualizar mantém", async () => {
    const user = await renderizar("/?aba=analise");
    await user.click(await screen.findByRole("button", { name: /^Período da análise/ }));
    await user.click(screen.getByRole("button", { name: "3m" }));
    expect(endereco()).toBe("/?aba=analise&analise=2026-09_2026-11");

    cleanup();
    await renderizar("/?aba=analise&analise=2026-09_2026-11");
    expect(await screen.findByRole("button", { name: "Período da análise: set/26 a nov/26" })).toBeInTheDocument();
  });

  it("ignora um período inválido no endereço", async () => {
    await renderizar("/?aba=analise");
    const padrao = (await screen.findByRole("button", { name: /^Período da análise/ })).getAttribute("aria-label");
    cleanup();
    await renderizar("/?aba=analise&analise=2026-11_2026-09");
    expect(await screen.findByRole("button", { name: padrao! })).toBeInTheDocument();
  });

  it("Parceladas, na aba Cartões, mantém o mês", async () => {
    const user = await renderizar("/?aba=cartoes&mes=2026-11");
    await user.click(screen.getByRole("button", { name: /^Ver compras parceladas/ }));
    expect(periodo()).toHaveTextContent("Novembro de 2026");
  });

  it.each(["2026-99", "2026-1", "ontem", "2031-05", ""])("ignora o mês %s do endereço", async (mes) => {
    await renderizar(`/?mes=${mes}&fatura=todos`);
    expect(periodo()).toHaveTextContent("Dezembro de 2026");
  });

  it("aceita Todos os meses e um mês futuro com parcela", async () => {
    await renderizar("/?mes=todos");
    expect(periodo()).toHaveTextContent("Todos os meses");
    cleanup();
    await renderizar("/?mes=2027-01");
    expect(periodo()).toHaveTextContent("Janeiro de 2027");
  });
});
