import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import RelatorioFinanceiro from "./index";
import { alterarTransacao, criarTransacao, listarTransacoes } from "../Services/TransacaoService";
import { criarCompraParcelada, listarComprasParceladas } from "../Services/CompraParceladaService";
import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { limparSessao } from "../Utils/sessao";
import { entrarNaConta } from "../test/sessao";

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
  return <p data-testid="endereco">{local.pathname + local.search}</p>;
}

async function renderizar(rota: string | { pathname: string; search?: string; state: unknown } = "/") {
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
  return user;
}

const texto = (elemento: HTMLElement) => (elemento.textContent ?? "").replace(/\s/g, " ");
const botaoNova = () => screen.queryByRole("button", { name: "+ Nova transação" });

const esperarBotaoNaLinhaDoMes = () => expect(screen.getByTestId("faixa-do-mes")).toContainElement(botaoNova());

async function preencherDespesa(user: ReturnType<typeof userEvent.setup>, descricao: string, valor: string) {
  await user.click(botaoNova()!);
  const modal = within(await screen.findByRole("dialog", { name: "Nova transação" }));
  await user.type(modal.getByLabelText("Descrição"), descricao);
  await user.type(modal.getByLabelText("Valor"), valor);
  await user.clear(modal.getByLabelText(/Data/));
  await user.type(modal.getByLabelText(/Data/), "2026-12-19");
  await user.selectOptions(modal.getByLabelText("Tipo"), "despesa");
  await modal.findByRole("option", { name: "Categoria" });
  await user.selectOptions(modal.getByLabelText("Categoria"), "1");
  return modal;
}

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
  localStorage.clear();
});

describe("Nova transação pela Visão geral", () => {
  it("cadastra e continua na Visão geral, com totais e calendário atualizados", async () => {
    const user = await renderizar();
    const painel = screen.getByRole("tabpanel");
    expect(texto(painel)).not.toContain("Farmácia");
    expect(texto(painel)).toContain("R$ 3.710,15");

    vi.mocked(criarTransacao).mockImplementation(async () => {
      vi.mocked(listarTransacoes).mockResolvedValue([
        ...transacoes,
        { ...base, id: 6, descricao: "Farmácia", valor: 100, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-12-19T00:00:00" },
      ]);
      return undefined as never;
    });
    const modal = await preencherDespesa(user, "Farmácia", "10000");
    await user.click(modal.getByRole("button", { name: "Dinheiro / Débito / Pix" }));
    await user.click(modal.getByRole("button", { name: "Salvar transação" }));

    expect(await within(screen.getByTestId("calendario")).findByText("Farmácia")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Visão geral" })).toHaveAttribute("aria-selected", "true");
    expect(texto(painel)).toContain("R$ 3.810,15");
    expect(criarTransacao).toHaveBeenCalledWith(expect.objectContaining({ descricao: "Farmácia", valor: 100, tipo: 2 }));
  });

  it("compra parcelada atualiza a fatura", async () => {
    const user = await renderizar();
    vi.mocked(criarCompraParcelada).mockImplementation(async () => {
      vi.mocked(listarComprasParceladas).mockResolvedValue([
        ...compras,
        { ...compras[0], id: 2, descricao: "Geladeira", parcelas: [{ id: 21, numero: 1, valor: 400, dataVencimento: "2026-12-25T00:00:00", paga: false }] },
      ]);
      return undefined as never;
    });
    const modal = await preencherDespesa(user, "Geladeira", "80000");
    await user.click(modal.getByRole("button", { name: "Cartão de crédito" }));
    await user.selectOptions(modal.getByLabelText("Cartão de crédito", { selector: "select" }), "10");
    await user.selectOptions(modal.getByLabelText("Parcelas"), "2");
    await user.click(modal.getByRole("button", { name: "Salvar compra parcelada" }));

    await vi.waitFor(() => expect(texto(screen.getByRole("tab", { name: /^Cartões/ }))).toBe("Cartões · R$ 1.610"));
    expect(criarCompraParcelada).toHaveBeenCalledWith(expect.objectContaining({ descricao: "Geladeira", quantidadeParcelas: 2, cartaoId: 10 }));
    expect(screen.getByRole("tab", { name: "Visão geral" })).toHaveAttribute("aria-selected", "true");
  });

  it("o botão fica na linha do mês, fora do calendário, e aparece mesmo num mês sem transações", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue([]);
    vi.mocked(listarComprasParceladas).mockResolvedValue([]);
    await renderizar();

    expect(await screen.findByTestId("primeiros-passos")).toBeInTheDocument();
    esperarBotaoNaLinhaDoMes();
  });

  it("com Todos os meses, o botão continua na linha do mês e abre o cadastro", async () => {
    const user = await renderizar();
    await user.click(document.getElementById("select-mes")!);
    await user.click(screen.getByRole("button", { name: "Todos os meses" }));

    expect(screen.queryByTestId("calendario")).not.toBeInTheDocument();
    expect(screen.getByTestId("calendario-sem-mes")).toBeInTheDocument();
    esperarBotaoNaLinhaDoMes();

    await user.click(botaoNova()!);
    expect(await screen.findByRole("dialog", { name: "Nova transação" })).toBeInTheDocument();
  });

  it("fechar sem salvar guarda o que foi digitado", async () => {
    const user = await renderizar();
    await user.click(botaoNova()!);
    await user.type(await screen.findByLabelText("Descrição"), "Mercado");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(botaoNova()!);
    expect(screen.getByLabelText("Descrição")).toHaveValue("Mercado");
  });

  it("vindo do + do menu de baixo, abre sobre a aba do endereço e não reabre depois de fechar", async () => {
    const user = await renderizar({ pathname: "/", search: "?aba=cartoes", state: { novaTransacao: true } });
    expect(await screen.findByRole("dialog", { name: "Nova transação" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /^Cartões/ })).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByTestId("endereco")).toHaveTextContent("/?aba=cartoes");
  });

  it("não aparece na aba Cartões e não se repete na aba Transações", async () => {
    const user = await renderizar("/?aba=cartoes");
    expect(botaoNova()).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Transações" }));
    expect(await screen.findAllByRole("button", { name: "+ Nova transação" })).toHaveLength(1);
  });
});

describe("Criar e editar pelo dia do calendário", () => {
  const dia = (data: string) => document.querySelector(`[data-data="${data}"]`) as HTMLElement;

  it("abre o cadastro com o dia, e o botão de cima continua abrindo com hoje", async () => {
    const user = await renderizar();
    await user.click(dia("2026-12-10"));
    await user.click(screen.getByRole("button", { name: "+ Nova transação neste dia" }));
    expect(await screen.findByLabelText(/Data/)).toHaveValue("2026-12-10");

    await user.keyboard("{Escape}");
    await user.click(botaoNova()!);
    expect(screen.getByLabelText(/Data/)).toHaveValue("2026-12-20");
  });

  it("edita a transação do dia e continua na Visão geral, com tudo atualizado", async () => {
    vi.mocked(alterarTransacao).mockImplementation(async () => {
      vi.mocked(listarTransacoes).mockResolvedValue(transacoes.map((t) => (t.id === 2 ? { ...t, valor: 900 } : t)));
      return undefined as never;
    });
    const user = await renderizar();
    await user.click(dia("2026-12-09"));
    await user.click(screen.getByRole("button", { name: /^Editar\s*Mercado/ }));
    const valor = within(await screen.findByRole("dialog", { name: "Editar transação" })).getByLabelText("Valor");
    await user.clear(valor);
    await user.type(valor, "90000{Enter}");

    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(alterarTransacao).toHaveBeenCalledWith(2, expect.objectContaining({ valor: 900, data: "2026-12-09" }));
    expect(dia("2026-12-09")).toHaveTextContent("−900");
    expect(texto(screen.getByTestId("valor-despesas"))).toContain("R$ 3.910,15");
    expect(screen.getByRole("tab", { name: "Visão geral" })).toHaveAttribute("aria-selected", "true");
  });

  it("a compra parcelada do dia abre a edição de compra", async () => {
    const user = await renderizar();
    await user.click(dia("2026-12-03"));
    await user.click(screen.getByRole("button", { name: /^Editar\s*Notebook/ }));
    expect(await screen.findByRole("dialog", { name: "Editar compra parcelada" })).toBeInTheDocument();
  });
});

describe("Primeiros passos", () => {
  const passos = () => screen.queryByTestId("primeiros-passos");
  const semLancamentos = () => {
    vi.mocked(listarTransacoes).mockResolvedValue([]);
    vi.mocked(listarComprasParceladas).mockResolvedValue([]);
  };

  it("aparece na conta vazia, no lugar do aviso, com o cartão marcado, e some no primeiro lançamento", async () => {
    semLancamentos();
    const user = await renderizar();
    expect(within(passos()!).getAllByRole("button").map((botao) => botao.textContent)).toEqual([
      expect.stringMatching(/^Cadastre um cartão/),
      expect.stringMatching(/^Importe um extrato/),
      expect.stringMatching(/^Adicione a primeira transação/),
      expect.stringMatching(/^Defina limites de gasto/),
      "Importar extrato",
    ]);
    expect(screen.queryByText("Nenhuma transação para os filtros escolhidos.")).not.toBeInTheDocument();
    expect(within(passos()!).getByRole("button", { name: /Cadastre um cartão/ })).toHaveTextContent("Feito");

    await user.click(within(passos()!).getByRole("button", { name: "Importar extrato" }));
    expect(await screen.findByRole("dialog", { name: /Importar/ })).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await user.click(within(passos()!).getByRole("button", { name: /Adicione a primeira transação/ }));
    await user.click(within(passos()!).getByRole("button", { name: "Adicionar transação" }));
    vi.mocked(criarTransacao).mockImplementation(async () => {
      vi.mocked(listarTransacoes).mockResolvedValue([transacoes[0]]);
      return undefined as never;
    });
    await user.type(await screen.findByLabelText("Descrição"), "Mercado");
    await user.type(screen.getByLabelText("Valor"), "62");
    await user.selectOptions(screen.getByLabelText("Tipo"), "despesa");
    await user.click(screen.getByRole("button", { name: "Dinheiro / Débito / Pix" }));
    await user.selectOptions(screen.getByLabelText("Categoria"), await screen.findByRole("option", { name: "Categoria" }));
    await user.click(screen.getByRole("button", { name: "Salvar transação" }));
    await vi.waitFor(() => expect(passos()).not.toBeInTheDocument());
  });

  it("dispensado, não volta nem depois de sair e entrar, mas aparece para outra conta", async () => {
    semLancamentos();
    entrarNaConta("1");
    const user = await renderizar();
    await user.click(screen.getByRole("button", { name: "Dispensar" }));
    expect(passos()).not.toBeInTheDocument();
    expect(screen.getByText("Nenhuma transação para os filtros escolhidos.")).toBeInTheDocument();

    cleanup();
    limparSessao();
    entrarNaConta("1");
    await renderizar();
    expect(passos()).not.toBeInTheDocument();

    cleanup();
    limparSessao();
    entrarNaConta("2");
    await renderizar();
    expect(passos()).toBeInTheDocument();
  });

  it("não aparece num mês vazio de uma conta em uso", async () => {
    await renderizar("/?mes=2026-10");
    expect(passos()).not.toBeInTheDocument();
    expect(screen.getByText("Nenhuma transação para os filtros escolhidos.")).toBeInTheDocument();
  });

  it("não aparece quando uma busca falhou", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    semLancamentos();
    vi.mocked(listarTransacoes).mockRejectedValue(new Error("fora do ar"));
    await renderizar();
    expect(passos()).not.toBeInTheDocument();
  });
});
