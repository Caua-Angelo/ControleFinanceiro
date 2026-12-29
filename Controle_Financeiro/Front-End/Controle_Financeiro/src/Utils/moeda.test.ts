import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CHAVE_MOEDA, definirMoeda, esquecerMoeda, moedaAtual, semSimboloDeMoeda, simboloDaMoeda, useMoeda } from "./moeda";

describe("moeda", () => {
  it("sem escolha, ou com um valor desconhecido, vale o real", () => {
    expect(moedaAtual()).toBe("BRL");
    localStorage.setItem(CHAVE_MOEDA, "JPY");
    expect(moedaAtual()).toBe("BRL");
  });

  it("guarda a escolha no navegador, e esquecer volta ao real", () => {
    definirMoeda("EUR");
    expect(moedaAtual()).toBe("EUR");
    expect(localStorage.getItem(CHAVE_MOEDA)).toBe("EUR");

    esquecerMoeda();

    expect(moedaAtual()).toBe("BRL");
    expect(localStorage.getItem(CHAVE_MOEDA)).toBeNull();
  });

  it("escreve o símbolo como o Intl em português", () => {
    expect(["BRL", "USD", "EUR", "GBP"].map((moeda) => simboloDaMoeda(moeda as "BRL"))).toEqual(["R$", "US$", "€", "£"]);
    definirMoeda("USD");
    expect(simboloDaMoeda()).toBe("US$");
  });

  it.each(["R$ 10,50", "US$ 10,50", "€10,50", "£ 10,50", "r$10,50"])("tira o símbolo de %s", (texto) => {
    expect(semSimboloDeMoeda(texto).trim()).toBe("10,50");
  });

  it("avisa os componentes quando a moeda muda", () => {
    const { result } = renderHook(() => useMoeda());
    expect(result.current).toBe("BRL");

    act(() => definirMoeda("GBP"));

    expect(result.current).toBe("GBP");
  });
});
