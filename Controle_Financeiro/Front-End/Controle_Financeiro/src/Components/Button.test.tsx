import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button: ações das listas com contorno", () => {
  it("Editar tem contorno roxo e fundo branco, sem fundo cheio", () => {
    render(<Button label="Editar" onClick={vi.fn()} variant="acao" icone="editar" />);
    const botao = screen.getByRole("button", { name: "Editar" });

    expect(botao).toHaveClass("h-9", "rounded-lg", "bg-superficie", "border-tinta", "text-tinta");
    expect(botao).not.toHaveClass("bg-tinta");
  });

  it("Excluir tem contorno vermelho e fundo branco, sem fundo cheio", () => {
    render(<Button label="Excluir" onClick={vi.fn()} variant="acaoPerigo" icone="excluir" />);
    const botao = screen.getByRole("button", { name: "Excluir" });

    expect(botao).toHaveClass("h-9", "rounded-lg", "bg-superficie", "border-despesa", "text-despesa");
    expect(botao).not.toHaveClass("bg-despesa");
  });

  it("usa ícone em SVG, sem as imagens png antigas", () => {
    const { container } = render(<Button label="Editar" onClick={vi.fn()} variant="acao" icone="editar" />);

    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("img")).toBeNull();
  });

  it("não chama o clique quando está desabilitado", () => {
    const onClick = vi.fn();
    render(<Button label="Editar" onClick={onClick} variant="acao" disabled />);

    screen.getByRole("button", { name: "Editar" }).click();
    expect(onClick).not.toHaveBeenCalled();
  });
});
