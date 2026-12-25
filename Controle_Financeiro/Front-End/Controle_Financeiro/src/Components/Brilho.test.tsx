import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { Brilho } from "./Brilho";
import { simularTela } from "../test/tela";

afterEach(() => vi.unstubAllGlobals());

it("envolve a imagem do cartão com o reflexo", () => {
  simularTela();
  const { container } = render(
    <Brilho>
      <img alt="Cartão Nubank" />
    </Brilho>,
  );

  expect(screen.getByRole("img", { name: "Cartão Nubank" })).toBeInTheDocument();
  expect(container.firstElementChild).toHaveClass("shrink-0");
});

it("com movimento reduzido mostra só a imagem", () => {
  simularTela({ movimentoReduzido: true });
  const { container } = render(
    <Brilho>
      <img alt="Cartão Nubank" />
    </Brilho>,
  );

  expect(container.innerHTML).toBe('<img alt="Cartão Nubank">');
});
