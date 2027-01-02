import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { ListaVazia } from "./ListaVazia";

it("mostra a frase em destaque e o próximo passo, sem caixa em volta", () => {
  render(<ListaVazia titulo="Nenhum cartão cadastrado">Cadastre o primeiro.</ListaVazia>);

  expect(screen.getByText("Nenhum cartão cadastrado")).toHaveClass("font-semibold", "text-texto");
  expect(screen.getByText("Cadastre o primeiro.")).toHaveClass("text-texto-suave");
  expect(screen.getByTestId("lista-vazia").className).not.toMatch(/border|bg-|shadow|rounded/);
});

it("sem próximo passo, fica só a frase", () => {
  render(<ListaVazia titulo="Nenhum gasto neste mês" />);

  expect(screen.getByTestId("lista-vazia")).toHaveTextContent(/^Nenhum gasto neste mês$/);
});
