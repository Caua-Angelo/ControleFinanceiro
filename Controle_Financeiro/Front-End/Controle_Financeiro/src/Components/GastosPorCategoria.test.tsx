import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { consultarCategoria } from "../Services/CategoriaService";
import { Finalidade } from "../Types/Finalidade";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";

import { GastosPorCategoria } from "./GastosPorCategoria";

vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn() }));

const NOMES = ["Moradia", "Mercado", "Lazer", "Saúde", "Transporte", "Pets", "Viagens"];
const DUAS = [
  { categoriaId: 2, valor: 250 },
  { categoriaId: 1, valor: 750 },
];
const SETE = [600, 200, 100, 50, 30, 15, 5].map((valor, i) => ({ categoriaId: i + 1, valor }));

const itens = () => screen.findAllByRole("listitem");

beforeEach(() => {
  vi.mocked(consultarCategoria).mockResolvedValue(NOMES.map((descricao, i) => ({ id: i + 1, descricao, finalidade: Finalidade.Despesa })));
});

afterEach(() => {
  act(() => definirValoresVisiveis(true));
});

describe("GastosPorCategoria", () => {
  it("mostra nome, valor, % e barra de cada categoria, da maior para a menor", async () => {
    render(<GastosPorCategoria mes="2026-12" despesas={DUAS} />);

    const [moradia, mercado] = await itens();
    expect(moradia).toHaveTextContent(/^MoradiaR\$\s750,0075%$/);
    expect(within(moradia).getByTestId("barra-categoria")).toHaveStyle({ width: "75%" });
    expect(mercado).toHaveTextContent(/^MercadoR\$\s250,0025%$/);
    expect(within(mercado).getByTestId("barra-categoria")).toHaveStyle({ width: "25%" });
    expect(screen.getByText("dez/26")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("começa com as 5 maiores e mostra as outras em 'Ver mais'", async () => {
    render(<GastosPorCategoria mes="2026-12" despesas={SETE} />);
    expect(await itens()).toHaveLength(5);

    await userEvent.click(screen.getByRole("button", { name: "Ver mais 2 categorias" }));
    expect(await itens()).toHaveLength(7);
    // 5 de 1.000 é 0,5%.
    expect((await itens())[6]).toHaveTextContent(/Viagens.*<1%$/);

    await userEvent.click(screen.getByRole("button", { name: "Mostrar menos" }));
    expect(await itens()).toHaveLength(5);
  });

  it("com o olhinho fechado somem os valores, as porcentagens e as barras", async () => {
    render(<GastosPorCategoria mes="2026-12" despesas={DUAS} />);
    await itens();

    act(() => definirValoresVisiveis(false));

    expect((await itens())[0]).toHaveTextContent("MoradiaR$ ••••••%");
    expect(screen.getByTestId("gastos-por-categoria")).not.toHaveTextContent(/750|250|75%|25%/);
    expect(screen.queryByTestId("barra-categoria")).not.toBeInTheDocument();
  });

  it("avisa quando não há gasto no período", async () => {
    const { rerender } = render(<GastosPorCategoria mes="2026-12" despesas={[]} />);
    expect(await screen.findByText("Nenhum gasto neste mês.")).toBeInTheDocument();

    rerender(<GastosPorCategoria mes="todos" despesas={[]} />);
    expect(screen.getByText("Nenhum gasto lançado.")).toBeInTheDocument();
    expect(screen.getByText("todos os meses")).toBeInTheDocument();
  });

  it("não diz que o mês está sem gasto enquanto as transações carregam", async () => {
    render(<GastosPorCategoria mes="2026-12" despesas={[]} carregando />);
    await act(async () => {});

    expect(screen.getByText("Carregando...")).toBeInTheDocument();
    expect(screen.queryByText("Nenhum gasto neste mês.")).not.toBeInTheDocument();
  });

  it("avisa quando as categorias não carregam", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(consultarCategoria).mockRejectedValue(new Error("falhou"));
    render(<GastosPorCategoria mes="2026-12" despesas={DUAS} />);

    expect(await screen.findByText("Não foi possível carregar as categorias.")).toBeInTheDocument();
    vi.mocked(console.error).mockRestore();
  });
});
