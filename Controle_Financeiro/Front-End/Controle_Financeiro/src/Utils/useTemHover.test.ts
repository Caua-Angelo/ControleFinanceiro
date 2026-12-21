import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CONSULTA_HOVER, useTemHover } from "./useTemHover";

function simularMidia(temHover: boolean) {
  const ouvintes: Array<() => void> = [];
  const consulta = { matches: temHover, addEventListener: (_: string, fn: () => void) => ouvintes.push(fn), removeEventListener: vi.fn() };
  const matchMedia = vi.fn(() => consulta);
  vi.stubGlobal("matchMedia", matchMedia);
  return {
    matchMedia,
    mudar(novo: boolean) {
      consulta.matches = novo;
      ouvintes.forEach((fn) => fn());
    },
  };
}

describe("useTemHover", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("diz que há mouse no computador, pela consulta de hover e ponteiro fino", () => {
    const midia = simularMidia(true);
    const { result } = renderHook(() => useTemHover());
    expect(result.current).toBe(true);
    expect(midia.matchMedia).toHaveBeenCalledWith(CONSULTA_HOVER);
    expect(CONSULTA_HOVER).toBe("(hover: hover) and (pointer: fine)");
  });

  it("diz que não há mouse no celular e acompanha a mudança da mídia", () => {
    const midia = simularMidia(false);
    const { result } = renderHook(() => useTemHover());
    expect(result.current).toBe(false);

    act(() => midia.mudar(true));
    expect(result.current).toBe(true);
  });

  it("considera sem mouse quando o navegador não tem matchMedia", () => {
    vi.stubGlobal("matchMedia", undefined);
    const { result } = renderHook(() => useTemHover());
    expect(result.current).toBe(false);
  });
});
