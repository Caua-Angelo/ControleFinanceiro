import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CHAVE_VALORES_VISIVEIS, definirValoresVisiveis, lerValoresVisiveis, useValoresVisiveis } from "./valoresVisiveis";

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("preferência de valores visíveis", () => {
  it("começa visível sem preferência guardada", () => {
    expect(lerValoresVisiveis()).toBe(true);
    const { result } = renderHook(() => useValoresVisiveis());
    expect(result.current.visiveis).toBe(true);
    expect(result.current.oculto).toBe(false);
  });

  it("alterna e grava 0 e 1 no localStorage", () => {
    const { result } = renderHook(() => useValoresVisiveis());

    act(() => result.current.alternar());
    expect(result.current.oculto).toBe(true);
    expect(localStorage.getItem(CHAVE_VALORES_VISIVEIS)).toBe("0");

    act(() => result.current.alternar());
    expect(result.current.visiveis).toBe(true);
    expect(localStorage.getItem(CHAVE_VALORES_VISIVEIS)).toBe("1");
  });

  it("lê a preferência guardada ao montar", () => {
    localStorage.setItem(CHAVE_VALORES_VISIVEIS, "0");
    const { result } = renderHook(() => useValoresVisiveis());
    expect(result.current.oculto).toBe(true);
  });

  it("ignora valor desconhecido e mostra os valores", () => {
    localStorage.setItem(CHAVE_VALORES_VISIVEIS, "talvez");
    expect(lerValoresVisiveis()).toBe(true);
  });

  it("mostra os valores quando o localStorage falha", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    expect(lerValoresVisiveis()).toBe(true);
  });

  it("avisa todos os componentes que usam o hook", () => {
    const a = renderHook(() => useValoresVisiveis());
    const b = renderHook(() => useValoresVisiveis());
    act(() => definirValoresVisiveis(false));
    expect(a.result.current.oculto).toBe(true);
    expect(b.result.current.oculto).toBe(true);
  });
});
