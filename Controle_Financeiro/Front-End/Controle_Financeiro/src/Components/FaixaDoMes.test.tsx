import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { FaixaDoMes } from "./FaixaDoMes";

it("é uma faixa azul da largura da janela, presa abaixo do cabeçalho", () => {
  render(<FaixaDoMes>dezembro</FaixaDoMes>);
  // No computador ela para abaixo do cabeçalho, que tem 68px.
  expect(screen.getByTestId("faixa-do-mes")).toHaveClass("faixa-larga", "bg-abismo", "sticky", "top-0", "xl:top-17");
});

it("usa as cores do modo escuro também no modo claro", () => {
  render(<FaixaDoMes>dezembro</FaixaDoMes>);
  expect(screen.getByText("dezembro")).toHaveAttribute("data-tema", "escuro");
});
