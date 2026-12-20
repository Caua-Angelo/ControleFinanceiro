import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button: cores da paleta Octapod", () => {
  it("usa a cor da marca no botão principal", () => {
    render(<Button label="Salvar" onClick={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Salvar" })).toHaveClass("bg-tinta", "hover:bg-tinta-escura");
  });

  it("usa a cor de despesa no botão de excluir", () => {
    render(<Button label="Excluir" onClick={vi.fn()} variant="delete" />);

    expect(screen.getByRole("button", { name: /Excluir/ })).toHaveClass("bg-despesa");
  });

  it("destaca a página atual da paginação com a cor da marca", () => {
    render(<Button label="" onClick={vi.fn()} variant="paginacao" totalPaginas={3} paginaAtual={2} setPaginaAtual={vi.fn()} />);

    expect(screen.getByRole("button", { name: "2" })).toHaveClass("bg-tinta");
    expect(screen.getByRole("button", { name: "1" })).toHaveClass("bg-espuma");
  });
});
