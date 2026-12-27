import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cores, coresEscuras } from "../theme/cores";
import { simularPlacaDeVideo } from "../test/placaDeVideo";
import * as animacoes from "../Utils/animacoes";
import { FundoOndas } from "./FundoOndas";
import GradientWaves from "./reactBits/GradientWaves";

vi.mock("./reactBits/GradientWaves", () => ({ default: vi.fn(() => null) }));

const props = () => vi.mocked(GradientWaves).mock.lastCall![0];

/** Passa o tempo de abrir a tela e mais 61 quadros com este intervalo. */
function passarQuadros(intervalo: number) {
  const fila: FrameRequestCallback[] = [];
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => fila.push(f));
  vi.stubGlobal("cancelAnimationFrame", () => {});
  act(() => vi.advanceTimersByTime(4000));
  act(() => {
    for (let i = 1; i <= 61; i++) fila.shift()?.(i * intervalo);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(GradientWaves).mockClear();
  vi.spyOn(animacoes, "animacoesLigadas").mockReturnValue(true);
  simularPlacaDeVideo();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("FundoOndas", () => {
  it("não recebe cliques nem é lido por leitores de tela", () => {
    render(<FundoOndas />);
    expect(screen.getByTestId("fundo-ondas")).toHaveClass("pointer-events-none", "-z-10");
    expect(screen.getByTestId("fundo-ondas")).toHaveAttribute("aria-hidden", "true");
  });

  it.each([
    ["claro", cores],
    ["escuro", coresEscuras],
  ])("usa as cores da paleta no modo %s", (tema, paleta) => {
    localStorage.setItem("tema", tema);
    render(<FundoOndas />);
    expect(props()).toMatchObject({ horizonColor: paleta.oceano, waveColor: paleta.investimento, crestColor: paleta.tinta });
  });

  it("sem placa de vídeo, mostra a aurora", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(<FundoOndas />);
    expect(screen.getByTestId("fundo-aurora")).toBeInTheDocument();
    expect(screen.queryByTestId("fundo-ondas")).not.toBeInTheDocument();
  });

  it("com movimento reduzido, fica parado desde o começo", () => {
    vi.mocked(animacoes.animacoesLigadas).mockReturnValue(false);
    render(<FundoOndas />);
    expect(props()).toMatchObject({ paused: true, intro: false });
  });

  it.each([
    ["para num aparelho lento", 50, true],
    ["continua num aparelho que acompanha", 16, false],
    ["não confunde a aba em segundo plano com lentidão", 5000, false],
  ])("%s", (_, intervalo, paused) => {
    render(<FundoOndas />);
    expect(props().paused).toBe(false);
    passarQuadros(intervalo);
    expect(props().paused).toBe(paused);
  });
});
