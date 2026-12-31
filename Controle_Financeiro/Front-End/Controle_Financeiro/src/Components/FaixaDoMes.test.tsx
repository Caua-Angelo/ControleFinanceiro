import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { FaixaDoMes } from "./FaixaDoMes";

afterEach(() => {
  vi.restoreAllMocks();
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
});

function rolar(y: number, topo: number) {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  vi.spyOn(screen.getByTestId("faixa-do-mes"), "getBoundingClientRect").mockReturnValue({ top: topo } as DOMRect);
  fireEvent.scroll(window);
}

it("fica presa no topo e só ganha fundo quando para lá", () => {
  render(<FaixaDoMes>dezembro</FaixaDoMes>);
  const faixa = screen.getByTestId("faixa-do-mes");
  faixa.style.top = "68px";
  // No computador ela para abaixo do cabeçalho, que tem 68px.
  expect(faixa).toHaveClass("sticky", "top-0", "xl:top-17");
  expect(faixa.firstElementChild).toHaveClass("opacity-0", "bg-abismo");

  rolar(20, 90);
  expect(faixa).toHaveAttribute("data-parada", "false");
  rolar(300, 68);
  expect(faixa).toHaveAttribute("data-parada", "true");
  expect(faixa.firstElementChild).not.toHaveClass("opacity-0");
  rolar(0, 68);
  expect(faixa).toHaveAttribute("data-parada", "false");
});

it("usa as cores do modo escuro também no modo claro", () => {
  render(<FaixaDoMes>dezembro</FaixaDoMes>);
  expect(screen.getByText("dezembro")).toHaveAttribute("data-tema", "escuro");
});
