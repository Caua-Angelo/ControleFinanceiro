import { act, fireEvent, render, screen } from "@testing-library/react";
import { Toaster } from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BotaoSegurar } from "./BotaoSegurar";

const PERGUNTA = 'Excluir a transação "Mercado"?';

describe("BotaoSegurar", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function montar(disabled = false) {
    const aoSegurar = vi.fn();
    const confirmar = vi.spyOn(window, "confirm").mockReturnValue(true);
    render(
      <>
        <BotaoSegurar aoSegurar={aoSegurar} pergunta={PERGUNTA} disabled={disabled} />
        <Toaster />
      </>,
    );
    return { aoSegurar, confirmar, botao: screen.getByRole("button", { name: "Excluir" }) };
  }
  const esperar = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  it("exclui uma vez depois de segurado até o fim, sem outra pergunta", () => {
    const { aoSegurar, confirmar, botao } = montar();

    fireEvent.pointerDown(botao, { button: 0, isPrimary: true, pointerId: 1 });
    esperar(1000);
    expect(aoSegurar).not.toHaveBeenCalled();
    esperar(400);
    fireEvent.pointerUp(botao, { pointerId: 1 });
    fireEvent.click(botao, { detail: 1 });

    expect(aoSegurar).toHaveBeenCalledTimes(1);
    expect(confirmar).not.toHaveBeenCalled();
  });

  it("soltar logo não exclui e avisa que é preciso segurar", () => {
    const { aoSegurar, botao } = montar();

    fireEvent.pointerDown(botao, { button: 0, isPrimary: true, pointerId: 1 });
    esperar(100);
    fireEvent.pointerUp(botao, { pointerId: 1 });
    fireEvent.click(botao, { detail: 1 });

    expect(screen.getByText("Segure o botão para excluir.")).toBeInTheDocument();
    esperar(3000);
    expect(aoSegurar).not.toHaveBeenCalled();
  });

  it.each(["Enter", " "])("segurar a tecla %j também exclui", (key) => {
    const { aoSegurar, botao } = montar();

    fireEvent.keyDown(botao, { key });
    esperar(1400);
    fireEvent.keyUp(botao, { key });

    expect(aoSegurar).toHaveBeenCalledTimes(1);
  });

  it("acionado pelo leitor de tela, pede confirmação", () => {
    const { aoSegurar, confirmar, botao } = montar();

    confirmar.mockReturnValueOnce(false);
    fireEvent.click(botao, { detail: 0 });
    expect(confirmar).toHaveBeenCalledWith(PERGUNTA);
    expect(aoSegurar).not.toHaveBeenCalled();

    fireEvent.click(botao, { detail: 0 });
    expect(aoSegurar).toHaveBeenCalledTimes(1);
  });

  it("desabilitado não faz nada", () => {
    const { aoSegurar, botao } = montar(true);

    fireEvent.pointerDown(botao, { button: 0, isPrimary: true, pointerId: 1 });
    esperar(1400);
    expect(aoSegurar).not.toHaveBeenCalled();
  });
});
