import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { simularTela } from "../test/tela";
import { Entrada } from "./Entrada";

const animar = vi.fn();

function renderizar(movimentoReduzido = false) {
  const tela = simularTela({ movimentoReduzido });
  Element.prototype.animate = animar;
  const { unmount } = render(<Entrada>card</Entrada>);
  return { tela, unmount, card: screen.getByText("card") };
}

afterEach(() => {
  animar.mockReset();
  delete (Element.prototype as Partial<Element>).animate;
  vi.unstubAllGlobals();
});

describe("Entrada", () => {
  it("fica escondida até aparecer na tela e anima uma vez só", () => {
    const { tela, card } = renderizar();
    tela.continuarForaDaTela();
    expect(card).toHaveClass("opacity-0");
    expect(animar).not.toHaveBeenCalled();

    tela.entrarNaTela();
    expect(card).not.toHaveClass("opacity-0");
    expect(animar).toHaveBeenCalledTimes(1);
    expect(tela.esperando()).toBe(0);
  });

  it("termina sem transform, para as listas abertas ficarem por cima do card de baixo", () => {
    const { tela, card } = renderizar();
    tela.entrarNaTela();
    const [quadros, opcoes] = animar.mock.calls[0];
    expect(quadros.at(-1)).toEqual({ opacity: 1, transform: "none" });
    expect(opcoes).not.toHaveProperty("fill");
    expect(card).not.toHaveAttribute("style");
  });

  it("mostra o conteúdo direto com movimento reduzido", () => {
    const { card } = renderizar(true);
    expect(card).not.toHaveClass("opacity-0");
    expect(animar).not.toHaveBeenCalled();
  });

  it("para de observar ao sair da página", () => {
    const { tela, unmount } = renderizar();
    unmount();
    expect(tela.esperando()).toBe(0);
  });
});
