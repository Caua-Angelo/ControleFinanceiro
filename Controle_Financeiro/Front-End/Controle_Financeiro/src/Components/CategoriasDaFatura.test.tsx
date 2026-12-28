import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CategoriasDaFatura } from "./CategoriasDaFatura";
import { Finalidade } from "../Types/Finalidade";
import type { CompraDaFatura } from "../Utils/fatura";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";

const CATEGORIAS = ["Mercado", "Casa e eletrônicos", "Lazer", "Transporte", "Saúde", "Pets", "Viagens"].map((descricao, i) => ({
  id: i + 1,
  descricao,
  finalidade: Finalidade.Despesa,
}));

const compra = (id: number, categoriaId: number, valor: number): CompraDaFatura => ({
  id,
  categoriaId,
  valor,
  descricaoCompra: `Compra ${id}`,
  mes: "2026-12",
  dataCompra: "2026-12-01T00:00:00",
  origem: "avista",
  paga: false,
  cartaoId: 10,
});

const DUAS = [compra(1, 2, 120), compra(2, 1, 280), compra(3, 1, 100)];

function renderizar(compras: CompraDaFatura[], { categorias = CATEGORIAS, escolhida = null as number | null } = {}) {
  const onEscolher = vi.fn();
  const { container } = render(<CategoriasDaFatura compras={compras} categorias={categorias} escolhida={escolhida} onEscolher={onEscolher} />);
  return { onEscolher, container };
}

const itens = () => within(screen.getByRole("list", { name: "Gastos por categoria nesta fatura" })).getAllByRole("button");

afterEach(() => {
  act(() => definirValoresVisiveis(true));
  localStorage.clear();
});

describe("CategoriasDaFatura", () => {
  it("lista da maior para a menor, com o número de compras, a parte da fatura e o valor", () => {
    renderizar(DUAS);

    expect(itens()).toHaveLength(2);
    expect(itens()[0]).toHaveTextContent(/^Mercado2 compras · 76% da faturaR\$\s380,00$/);
    expect(itens()[1]).toHaveTextContent(/^Casa e eletrônicos1 compra · 24% da faturaR\$\s120,00$/);
  });

  it("avisa a categoria escolhida e, ao tocar nela de novo, tira a escolha", () => {
    const { onEscolher } = renderizar(DUAS, { escolhida: 1 });

    expect(itens()[0]).toHaveAttribute("aria-pressed", "true");
    expect(itens()[1]).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(itens()[1]);
    fireEvent.click(itens()[0]);
    expect(onEscolher.mock.calls).toEqual([[2], [null]]);
  });

  it("o olhinho esconde os valores e as porcentagens, e deixa os nomes e o número de compras", () => {
    renderizar(DUAS);
    act(() => definirValoresVisiveis(false));

    expect(itens()[0]).toHaveTextContent("Mercado2 compras · ••% da faturaR$ ••••");
  });

  it("com mais de cinco categorias, o resto fica no Ver mais", () => {
    renderizar(CATEGORIAS.map(({ id }) => compra(id, id, 100 - id)));

    expect(itens()).toHaveLength(5);
    fireEvent.click(screen.getByRole("button", { name: "Ver mais 2 categorias" }));
    expect(itens()).toHaveLength(7);
    fireEvent.click(screen.getByRole("button", { name: "Mostrar menos" }));
    expect(itens()).toHaveLength(5);
  });

  it("parte muito pequena aparece como menos de 1%", () => {
    renderizar([compra(1, 1, 999), compra(2, 2, 1)]);

    expect(itens()[1]).toHaveTextContent("<1% da fatura");
  });

  it("sem compras ou sem as categorias carregadas, não aparece", () => {
    expect(renderizar([]).container).toBeEmptyDOMElement();
    expect(renderizar(DUAS, { categorias: [] }).container).toBeEmptyDOMElement();
  });
});
