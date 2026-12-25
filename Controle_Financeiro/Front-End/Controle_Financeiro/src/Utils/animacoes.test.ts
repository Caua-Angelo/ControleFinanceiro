import { afterEach, describe, expect, it, vi } from "vitest";

import { simularTela } from "../test/tela";
import { animacoesLigadas } from "./animacoes";

afterEach(() => vi.unstubAllGlobals());

describe("animacoesLigadas", () => {
  it("anima quando a pessoa não pediu menos movimento", () => {
    simularTela();
    expect(animacoesLigadas()).toBe(true);
  });

  it("não anima quando a pessoa desligou as animações no aparelho", () => {
    simularTela({ movimentoReduzido: true });
    expect(animacoesLigadas()).toBe(false);
  });

  it("não anima num navegador sem IntersectionObserver", () => {
    simularTela();
    vi.stubGlobal("IntersectionObserver", undefined);
    expect(animacoesLigadas()).toBe(false);
  });
});
