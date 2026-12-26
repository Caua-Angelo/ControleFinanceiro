import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button: cores da paleta Octapod", () => {
  it("usa a cor da marca no botão principal", () => {
    render(<Button label="Salvar" onClick={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Salvar" })).toHaveClass("bg-tinta", "hover:bg-tinta-escura");
  });

  it("destaca a página atual da paginação com a cor da marca", () => {
    render(<Button label="" onClick={vi.fn()} variant="paginacao" totalPaginas={3} paginaAtual={2} setPaginaAtual={vi.fn()} />);

    expect(screen.getByRole("button", { name: "2" })).toHaveClass("bg-tinta");
    expect(screen.getByRole("button", { name: "1" })).toHaveClass("bg-espuma");
  });

  it("Cancelar tem letra escura sobre o fundo claro, e o principal tem letra branca", () => {
    render(<Button label="Cancelar" onClick={vi.fn()} variant="cancelModal" />);
    render(<Button label="Entrar" onClick={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveClass("bg-borda", "text-texto");
    expect(screen.getByRole("button", { name: "Cancelar" })).not.toHaveClass("text-white");
    expect(screen.getByRole("button", { name: "Entrar" })).toHaveClass("text-white");
  });
});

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
