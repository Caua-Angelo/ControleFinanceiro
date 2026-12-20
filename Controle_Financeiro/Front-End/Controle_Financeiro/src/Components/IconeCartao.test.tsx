import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IconeCartao } from "./IconeCartao";

describe("IconeCartao", () => {
  it("desenha um ícone de cartão escondido de leitores de tela", () => {
    render(<IconeCartao />);

    const icone = screen.getByTestId("icone-cartao");
    expect(icone.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
