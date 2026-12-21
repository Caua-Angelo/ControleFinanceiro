import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useTelaPequena } from "./useTelaPequena";

function simularTela(pequena: boolean) {
  const ouvintes: Array<() => void> = [];
  const consulta = {
    matches: pequena,
    addEventListener: (_: string, fn: () => void) => ouvintes.push(fn),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal("matchMedia", vi.fn(() => consulta));
  return {
    mudar(novo: boolean) {
      consulta.matches = novo;
      ouvintes.forEach((fn) => fn());
    },
  };
}

describe("useTelaPequena", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("diz se a tela é de celular e acompanha a mudança de largura", () => {
    const tela = simularTela(true);
    const { result } = renderHook(() => useTelaPequena());
    expect(result.current).toBe(true);

    act(() => tela.mudar(false));
    expect(result.current).toBe(false);
  });

  it("considera tela grande quando o navegador não tem matchMedia", () => {
    vi.stubGlobal("matchMedia", undefined);
    const { result } = renderHook(() => useTelaPequena());
    expect(result.current).toBe(false);
  });

  it("usa a consulta de mídia passada, como a de 768px do calendário", () => {
    simularTela(true);
    const { result } = renderHook(() => useTelaPequena("(max-width: 767px)"));

    expect(result.current).toBe(true);
    expect(window.matchMedia).toHaveBeenCalledWith("(max-width: 767px)");
  });
});
