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

  it("mostra as ações no cabeçalho", () => {
    render(<CardSecao titulo="Cartões" acoes={<button>+ Novo cartão</button>} />);

    expect(screen.getByTestId("cabecalho-card")).toContainElement(screen.getByRole("button", { name: "+ Novo cartão" }));
  });

  const secao = (nome: string) => screen.getByRole("heading", { name: nome }).closest("section");

  it("só mostra a descrição quando recebe", () => {
    const { rerender } = render(<CardSecao titulo="Cartões" />);
    expect(screen.queryByText("Cadastre seus cartões.")).not.toBeInTheDocument();
    rerender(<CardSecao titulo="Cartões" descricao="Cadastre seus cartões." />);
    expect(screen.getByText("Cadastre seus cartões.")).toBeInTheDocument();
  });

  it("fica direto na folha, sem caixa nem sombra, com o título na cor do texto", () => {
    render(<CardSecao titulo="Cartões" />);
    expect(secao("Cartões")?.className).not.toMatch(/rounded|shadow|bg-|border/);
    expect(screen.getByRole("heading", { name: "Cartões" })).toHaveClass("text-texto");
  });

  it("na variante escura, o título fica em branco numa faixa azul da largura da janela", () => {
    render(<CardSecao titulo="Fatura do mês" variante="escura" />);
    expect(screen.getByRole("heading", { name: "Fatura do mês" })).toHaveClass("text-white");
    expect(screen.getByTestId("cabecalho-card")).toHaveClass("faixa-larga", "bg-abismo");
  });

  it("as janelas continuam em caixa branca, e a do cadastro tem a faixa roxa", () => {
    const { rerender } = render(<CardSecao titulo="Evolução" variante="janela" />);
    expect(secao("Evolução")).toHaveClass("bg-superficie", "rounded-2xl", "shadow-lg");
    expect(secao("Evolução")).not.toHaveClass("border-t-4");
    rerender(<CardSecao titulo="Nova transação" variante="formulario" />);
    expect(secao("Nova transação")).toHaveClass("bg-superficie", "border-t-4", "border-t-tinta");
  });
});
