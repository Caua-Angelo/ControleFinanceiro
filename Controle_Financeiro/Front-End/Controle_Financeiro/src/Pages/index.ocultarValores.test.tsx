import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import RelatorioFinanceiro from "./index";
import { listarTransacoes } from "../Services/TransacaoService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { esperarGraficos } from "../test/interacoes";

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
vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn().mockResolvedValue([{ id: 1, descricao: "Categoria", finalidade: 2 }]) }));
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
  await esperarGraficos();
  return user;
}

const TEM_REAIS = /R\$\s?-?\d/;
const TEM_PERCENTUAL = /\d+\s?%/;

function semValores(elemento: HTMLElement) {
  // O CSS dos componentes do React Bits fica em <style> dentro da página; só conta o que a pessoa lê.
  const copia = elemento.cloneNode(true) as HTMLElement;
  copia.querySelectorAll("style").forEach((estilo) => estilo.remove());
  const texto = (copia.textContent ?? "").replace(/\s/g, " ");
  expect(texto.match(new RegExp(".{0,60}" + TEM_REAIS.source + ".{0,20}"))?.[0] ?? "").toBe("");
  expect(texto).not.toMatch(TEM_PERCENTUAL);
  elemento.querySelectorAll("[aria-label], [title]").forEach((el) => {
    expect(el.getAttribute("aria-label") ?? "").not.toMatch(TEM_REAIS);
    expect(el.getAttribute("title") ?? "").not.toMatch(TEM_REAIS);
  });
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

describe("Resumo com o olhinho fechado", () => {
  it("o olhinho fica ao lado do seletor de mês e começa aberto, com os valores visíveis", async () => {
    await renderizar();

    const botao = screen.getByRole("button", { name: "Esconder valores" });
    expect(botao).toHaveAttribute("aria-pressed", "false");
    expect(botao.parentElement?.contains(document.getElementById("select-mes"))).toBe(true);
    expect(screen.getByRole("tab", { name: /^Cartões/ }).textContent?.replace(/\s/g, " ")).toBe("Cartões · R$ 1.210");
  });

  it("o olhinho vem antes do seletor de mês nas abas que têm o Período", async () => {
    const user = await renderizar();

    for (const aba of ["Visão geral", "Transações"]) {
      await user.click(screen.getByRole("tab", { name: aba }));
      const botao = screen.getByRole("button", { name: "Esconder valores" });
      const seletor = document.getElementById("select-mes")!;
      expect(botao.compareDocumentPosition(seletor) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      // A seta de mês anterior também fica depois do olhinho.
      expect(botao.parentElement?.querySelector("button")).toBe(botao);
      // Os dois ficam num grupo que não quebra de linha no celular.
      expect(botao.parentElement?.contains(seletor)).toBe(true);
      expect(botao.parentElement).not.toHaveClass("flex-wrap");
    }
  });

  it("esconde os valores em todas as abas e no gráfico expandido, e volta ao abrir o olho", async () => {
    const user = await renderizar();
    await screen.findByText("Salário");

    await user.click(screen.getByRole("button", { name: "Esconder valores" }));
    expect(screen.getByRole("tab", { name: /^Cartões/ }).textContent?.replace(/\s/g, " ")).toBe("Cartões · R$ ••••");
    semValores(document.body);

    await user.click(within(screen.getByTestId("linha-dos-gastos")).getByRole("button", { name: "Ver o gráfico maior" }));
    await esperarGraficos();
    const modal = screen.getByRole("dialog", { name: "Evolução financeira" });
    within(within(modal).getByTestId("meses-evolucao")).getByRole("button", { name: "Ver dezembro de 2026" }).focus();
    await user.keyboard("{Enter}");
    expect(within(modal).getByRole("dialog", { name: /dezembro de 2026/i })).toHaveTextContent("R$ ••••");
    semValores(document.body);
    await user.keyboard("{Escape}{Escape}");

    await user.click(screen.getByRole("tab", { name: "Transações" }));
    expect((await screen.findAllByText("Mercado")).length).toBeGreaterThan(0);
    semValores(document.body);

    await user.click(screen.getByRole("tab", { name: /^Cartões/ }));
    await esperarGraficos();
    expect(screen.getByTestId("total-fatura")).toHaveTextContent("R$ ••••");
    semValores(document.body);

    await user.click(screen.getByRole("button", { name: "Mostrar valores" }));
    expect(screen.getByTestId("total-fatura").textContent?.replace(/\s/g, " ")).toBe("R$ 1.210,15");
  });

  it("continua escondido depois de recarregar a página", async () => {
    localStorage.setItem("valores-visiveis", "0");
    await renderizar();
    await screen.findByText("Salário");

    expect(screen.getByRole("button", { name: "Mostrar valores" })).toHaveAttribute("aria-pressed", "true");
    semValores(document.body);
  });
});
