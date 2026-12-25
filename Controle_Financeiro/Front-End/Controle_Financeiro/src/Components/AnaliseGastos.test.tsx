import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { consultarCategoria } from "../Services/CategoriaService";
import { Finalidade } from "../Types/Finalidade";
import type { TransacaoComCartao } from "../Utils/mesesLancamento";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";
import { AnaliseGastos } from "./AnaliseGastos";

vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn() }));

const NOMES = ["Mercado", "Lazer", "Saúde", "Transporte", "Pets", "Viagens", "Educação", "Moradia"];
const base = { usuarioId: 1, usuarioNome: "Teste", categoriaDescricao: "Categoria" };
let id = 1;
const receita = (mes: string, valor: number): TransacaoComCartao => ({ ...base, id: id++, descricao: "Salário", valor, tipo: 1, categoriaId: 20, finalidadeCategoria: Finalidade.Receita, data: `${mes}-05` });
const gasto = (mes: string, valor: number, categoriaId = 1, descricao = "Feira"): TransacaoComCartao => ({ ...base, id: id++, descricao, valor, tipo: 2, categoriaId, finalidadeCategoria: Finalidade.Despesa, data: `${mes}-09` });
const aporte = (mes: string, valor: number): TransacaoComCartao => ({ ...base, id: id++, descricao: "MXRF11", valor, tipo: 3, categoriaId: 30, categoriaDescricao: "Ações e fundos", finalidadeCategoria: Finalidade.Investimento, data: `${mes}-07` });

const TRES_MESES = [
  ...["2026-09", "2026-10", "2026-11"].map((mes) => receita(mes, 2400)),
  gasto("2026-09", 900),
  gasto("2026-10", 1200),
  gasto("2026-11", 1500),
  aporte("2026-11", 600),
];

const card = async (titulo: string) => (await screen.findByRole("heading", { level: 2, name: titulo })).closest("section")!;
const texto = (elemento: HTMLElement) => elemento.textContent!.replace(/\s/g, " ");
const abrir = (transacoes: TransacaoComCartao[], dadosCompletos = true) =>
  render(<AnaliseGastos transacoes={transacoes} compras={[]} cartoes={[]} meses={3} dadosCompletos={dadosCompletos} />);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 25, 12) });
  vi.mocked(consultarCategoria).mockResolvedValue(NOMES.map((descricao, i) => ({ id: i + 1, descricao, finalidade: Finalidade.Despesa })));
});
afterEach(() => {
  act(() => definirValoresVisiveis(true));
  vi.useRealTimers();
});

describe("AnaliseGastos", () => {
  it("mostra a média por mês e a parte da receita", async () => {
    abrir(TRES_MESES);

    const tipico = texto(await card("Seu mês típico"));
    expect(tipico).toContain("de set/26 a nov/26");
    expect(tipico).toContain("Você gastaR$ 1.200,0050% do que ganha");
    expect(tipico).toContain("Você investeR$ 200,008% do que ganha");
    expect(tipico).toContain("SobraR$ 1.000,00");
    expect(tipico).not.toContain("meses antes");
  });

  it("compara com o período anterior quando há gastos nele todo", async () => {
    abrir([...TRES_MESES, gasto("2026-06", 3300)]);

    expect(texto(await card("Seu mês típico"))).toContain("R$ 100 a mais que nos 3 meses antes");
  });

  it("diz o mês mais caro, o mais barato e em quantos meses investiu", async () => {
    abrir(TRES_MESES);

    expect(await card("Gastos mês a mês")).toHaveTextContent("Mais caro: novembro. Mais barato: setembro.");
    expect(await card("Investimentos mês a mês")).toHaveTextContent("Você investiu em 1 de 3 meses.");
    expect(await card("No que você investe")).toHaveTextContent("MXRF11");
  });

  it("mostra o que mudou, o que se repete e como a pessoa paga", async () => {
    abrir(TRES_MESES);

    expect(texto(await card("O que mudou"))).toContain("▲ R$ 450");
    expect(await card("Gastos que se repetem")).toHaveTextContent("em 3 de 3 meses");
    expect(await card("Como você paga")).toHaveTextContent("Sem cartão");
  });

  it("abre os gastos da categoria no período", async () => {
    abrir(TRES_MESES);

    await userEvent.click(await screen.findByRole("button", { name: /Mercado/ }));

    const janela = screen.getByRole("dialog", { name: "Mercado" });
    expect(within(janela).getAllByRole("listitem")).toHaveLength(3);
    expect(texto(janela)).toContain("R$ 3.600,00");
  });

  it("mostra 6 categorias e abre as outras em Ver mais", async () => {
    abrir(NOMES.map((nome, i) => gasto("2026-11", 100 + i, i + 1, nome)));
    const gastos = await card("No que você gasta");
    expect(within(gastos).getAllByRole("listitem")).toHaveLength(6);

    await userEvent.click(within(gastos).getByRole("button", { name: "Ver mais 2 categorias" }));

    expect(within(gastos).getAllByRole("listitem")).toHaveLength(8);
    expect(within(gastos).getByRole("button", { name: "Mostrar menos" })).toBeInTheDocument();
  });

  it("com o olhinho fechado, esconde números e barras de %, mas mantém as colunas", async () => {
    act(() => definirValoresVisiveis(false));
    const { container } = abrir([...TRES_MESES, gasto("2026-06", 3300)]);
    await screen.findByRole("button", { name: /Mercado/ });

    expect(container.textContent).not.toMatch(/R\$\s*\d|\d%/);
    expect(screen.queryAllByTestId("barra-analise")).toHaveLength(0);
    expect(screen.getAllByTestId("coluna-mes")).toHaveLength(6);
  });

  it("explica quando ainda não há mês completo", () => {
    abrir([gasto("2026-12", 50)]);

    expect(screen.getByText("A análise aparece depois do seu primeiro mês completo com lançamentos.")).toBeInTheDocument();
  });

  it("não mostra médias quando faltou carregar algum dado", () => {
    abrir(TRES_MESES, false);

    expect(screen.getByText(/Não foi possível carregar todos os lançamentos/)).toBeInTheDocument();
    expect(screen.queryByText("Seu mês típico")).not.toBeInTheDocument();
  });
});
