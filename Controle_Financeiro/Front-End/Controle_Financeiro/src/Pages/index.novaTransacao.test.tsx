import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import RelatorioFinanceiro from "./index";
import { criarTransacao, listarTransacoes } from "../Services/TransacaoService";
import { criarCompraParcelada, listarComprasParceladas } from "../Services/CompraParceladaService";
import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";

vi.mock("../Services/OrcamentoService", () => ({ listarOrcamentos: vi.fn().mockResolvedValue([]), definirOrcamentos: vi.fn() }));
vi.mock("../Services/MetaService", () => ({ listarMetas: vi.fn().mockResolvedValue([]) }));
vi.mock("../Services/TransacaoService", () => ({ listarTransacoes: vi.fn(), criarTransacao: vi.fn(), deletarTransacao: vi.fn(), alterarTransacao: vi.fn() }));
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
  return user;
}

const texto = (elemento: HTMLElement) => (elemento.textContent ?? "").replace(/\s/g, " ");
const botaoNova = () => screen.queryByRole("button", { name: "+ Nova transação" });

async function preencherDespesa(user: ReturnType<typeof userEvent.setup>, descricao: string, valor: string) {
  await user.click(botaoNova()!);
  const modal = within(screen.getByRole("dialog", { name: "Nova transação" }));
  await user.type(modal.getByLabelText("Descrição"), descricao);
  await user.type(modal.getByLabelText("Valor total"), valor);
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
  it("cadastra e continua na Visão geral, com totais, calendário e últimas transações atualizados", async () => {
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
    const modal = await preencherDespesa(user, "Farmácia", "100");
    await user.click(modal.getByRole("button", { name: "Dinheiro / Débito / Pix" }));
    await user.click(modal.getByRole("button", { name: "Criar Transação" }));

    expect(await within(screen.getByTestId("ultimas-transacoes")).findByText(/Farmácia/)).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Visão geral" })).toHaveAttribute("aria-selected", "true");
    expect(texto(painel)).toContain("R$ 3.810,15");
    expect(screen.getAllByText(/Farmácia/).length).toBeGreaterThan(1);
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
    const modal = await preencherDespesa(user, "Geladeira", "800");
    await user.click(modal.getByRole("button", { name: "Cartão de crédito" }));
    await user.selectOptions(modal.getByLabelText("Cartão de crédito", { selector: "select" }), "10");
    await user.selectOptions(modal.getByLabelText("Parcelas"), "2");
    await user.click(modal.getByRole("button", { name: "Criar Compra Parcelada" }));

    await vi.waitFor(() => expect(texto(screen.getByRole("tab", { name: /^Cartões/ }))).toBe("Cartões · R$ 1.610"));
    expect(criarCompraParcelada).toHaveBeenCalledWith(expect.objectContaining({ descricao: "Geladeira", quantidadeParcelas: 2, cartaoId: 10 }));
    expect(screen.getByRole("tab", { name: "Visão geral" })).toHaveAttribute("aria-selected", "true");
  });

  it("o botão fica no calendário, fora da barra, e aparece mesmo num mês sem lançamentos", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue([]);
    vi.mocked(listarComprasParceladas).mockResolvedValue([]);
    await renderizar();

    expect(await screen.findByText("Não há lançamentos para os filtros selecionados.")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "+ Nova transação" })).toHaveLength(1);
    expect(screen.getByTestId("calendario")).toContainElement(botaoNova());
  });

  it("com Todos os meses, o botão vai para o card que pede para escolher um mês e abre o cadastro", async () => {
    const user = await renderizar();
    await user.click(document.getElementById("select-mes")!);
    await user.click(screen.getByRole("button", { name: "Todos os meses" }));

    expect(screen.queryByTestId("calendario")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "+ Nova transação" })).toHaveLength(1);
    expect(screen.getByTestId("calendario-sem-mes")).toContainElement(botaoNova());

    await user.click(botaoNova()!);
    expect(screen.getByRole("dialog", { name: "Nova transação" })).toBeInTheDocument();
  });

  it("não aparece na aba Cartões e não se repete na aba Transações", async () => {
    const user = await renderizar("/?aba=cartoes");
    expect(botaoNova()).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Transações" }));
    expect(screen.getAllByRole("button", { name: "+ Nova transação" })).toHaveLength(1);
  });
});
