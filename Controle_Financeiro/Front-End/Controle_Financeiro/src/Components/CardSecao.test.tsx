import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CardSecao } from "./CardSecao";

describe("CardSecao", () => {
  it("mostra o título como heading de nível 2 e o conteúdo", () => {
    render(
      <CardSecao titulo="Suas transações">
        <p>Lista</p>
      </CardSecao>,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Suas transações" })).toBeInTheDocument();
    expect(screen.getByText("Lista")).toBeInTheDocument();
  });

  it("só mostra sobretítulo e descrição quando recebe", () => {
    const { rerender } = render(<CardSecao titulo="Cartões" />);
    expect(screen.queryByText("Visão geral")).not.toBeInTheDocument();

    rerender(<CardSecao titulo="Cartões" sobretitulo="Visão geral" descricao="Cadastre seus cartões." />);
    expect(screen.getByText("Visão geral")).toBeInTheDocument();
    expect(screen.getByText("Cadastre seus cartões.")).toBeInTheDocument();
  });

  it("mostra as ações no cabeçalho", () => {
    render(<CardSecao titulo="Cartões" acoes={<button>+ Novo cartão</button>} />);

    expect(screen.getByTestId("cabecalho-card")).toContainElement(screen.getByRole("button", { name: "+ Novo cartão" }));
  });

  it("usa o card branco com borda na variante padrão", () => {
    render(<CardSecao titulo="Cartões" />);

    const secao = screen.getByRole("heading", { name: "Cartões" }).closest("section");
    expect(secao).toHaveClass("bg-superficie", "rounded-2xl", "shadow-lg");
    expect(secao).not.toHaveClass("border-borda");
    expect(secao).not.toHaveClass("bg-espuma");
  });

  it("usa cabeçalho escuro na variante escura", () => {
    render(<CardSecao titulo="Fatura do mês" variante="escura" />);

    expect(screen.getByRole("heading", { name: "Fatura do mês" })).toHaveClass("degrade-claro");
  });

  it("mostra o selo com o ícone só quando recebe, roxo no card claro e claro no escuro", () => {
    const { rerender } = render(<CardSecao titulo="Cartões" />);
    expect(screen.queryByTestId("selo-card")).not.toBeInTheDocument();

    rerender(<CardSecao titulo="Cartões" icone={<svg data-testid="icone" />} />);
    expect(screen.getByTestId("selo-card")).toHaveClass("bg-tinta/10", "text-tinta");
    expect(screen.getByTestId("selo-card")).toContainElement(screen.getByTestId("icone"));

    rerender(<CardSecao titulo="Cartões" variante="escura" icone={<svg data-testid="icone" />} />);
    expect(screen.getByTestId("selo-card")).toHaveClass("bg-white/10", "text-white");
  });

  it("tem faixa roxa no topo na variante formulario", () => {
    const { rerender } = render(<CardSecao titulo="Nova transação" variante="formulario" />);
    const secao = () => screen.getByRole("heading", { name: "Nova transação" }).closest("section");
    expect(secao()).toHaveClass("border-t-4", "border-t-tinta", "bg-superficie");

    rerender(<CardSecao titulo="Nova transação" />);
    expect(secao()).not.toHaveClass("border-t-4");
  });

  it("usa sombra mais forte para se destacar do fundo em todas as variantes", () => {
    const { rerender } = render(<CardSecao titulo="Cartões" />);
    const secao = () => screen.getByRole("heading", { name: "Cartões" }).closest("section");
    expect(secao()).toHaveClass("shadow-lg", "shadow-abismo/25");

    rerender(<CardSecao titulo="Cartões" variante="escura" />);
    expect(secao()).toHaveClass("shadow-lg", "shadow-abismo/25");
  });
});
