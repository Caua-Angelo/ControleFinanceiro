import { render, screen } from "@testing-library/react";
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
