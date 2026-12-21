import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Categoria from "./Categoria";
import { consultarCategoria } from "../Services/CategoriaService";
import { Finalidade } from "../Types/Finalidade";

vi.mock("../Services/CategoriaService", () => ({
  consultarCategoria: vi.fn(),
  criarCategoria: vi.fn(),
  alterarCategoria: vi.fn(),
  deletarCategoria: vi.fn(),
}));

describe("Categorias: cores da paleta Octapod", () => {
  it("renderiza com a API mockada e usa a cor da marca no botão de criar", async () => {
    vi.mocked(consultarCategoria).mockResolvedValue([{ id: 1, descricao: "Mercado", finalidade: Finalidade.Despesa }]);

    render(
      <MemoryRouter>
        <Categoria />
      </MemoryRouter>,
    );

    expect((await screen.findAllByText("Mercado")).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Criar Categoria" })).toHaveClass("bg-tinta");
  });
});

describe("Categorias: layout dos cards", () => {
  function renderizar() {
    render(
      <MemoryRouter>
        <Categoria />
      </MemoryRouter>,
    );
  }

  it("usa os dois cards brancos padrão, com título de nível 2 sem tamanho exagerado, na página de 1600px", async () => {
    vi.mocked(consultarCategoria).mockResolvedValue([]);
    renderizar();

    for (const nome of ["Adicionar Nova Categoria", "Lista de Categorias"]) {
      const titulo = await screen.findByRole("heading", { level: 2, name: nome });
      expect(titulo).not.toHaveClass("text-3xl");
      expect(titulo.closest("section")).toHaveClass("bg-white");
      expect(titulo.closest("section")).not.toHaveClass("bg-espuma");
      expect(titulo.closest(".max-w-400")).not.toBeNull();
    }
  });

  it("diferencia o formulário de cadastro (faixa roxa) da lista, os dois com selo de ícone", async () => {
    vi.mocked(consultarCategoria).mockResolvedValue([]);
    renderizar();

    const adicionar = (await screen.findByRole("heading", { level: 2, name: "Adicionar Nova Categoria" })).closest("section");
    const lista = screen.getByRole("heading", { level: 2, name: "Lista de Categorias" }).closest("section");
    expect(adicionar).toHaveAttribute("data-variante", "formulario");
    expect(lista).toHaveAttribute("data-variante", "clara");
    expect(within(adicionar as HTMLElement).getByTestId("selo-card")).toBeInTheDocument();
    expect(within(lista as HTMLElement).getByTestId("selo-card")).toBeInTheDocument();
  });

  it("usa botões com contorno nas ações e deixa o roxo cheio só no Criar Categoria", async () => {
    vi.mocked(consultarCategoria).mockResolvedValue([{ id: 1, descricao: "Mercado", finalidade: Finalidade.Despesa }]);
    renderizar();

    const [editar] = await screen.findAllByRole("button", { name: "Editar" });
    const [excluir] = screen.getAllByRole("button", { name: "Excluir" });
    expect(editar).toHaveClass("border-tinta", "bg-white");
    expect(editar).not.toHaveClass("bg-tinta");
    expect(excluir).toHaveClass("border-despesa", "bg-white");
    expect(screen.getByRole("button", { name: "Criar Categoria" })).toHaveClass("bg-tinta");
  });
});
