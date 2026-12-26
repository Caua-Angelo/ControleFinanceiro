import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { lerArquivo } from "../test/arquivos";
import { cores, coresEscuras } from "../theme/cores";
import { acompanharTema, CHAVE_TEMA, definirTema, lerTema } from "./tema";

const pagina = document.documentElement;
const corDaBarra = () => document.querySelector('meta[name="theme-color"]')!.getAttribute("content");

/** Aparelho de mentira, no modo claro ou escuro. Devolve a função que troca o modo com o site aberto. */
function simularAparelho(escuro: boolean) {
  const ouvintes: (() => void)[] = [];
  const consulta = { matches: escuro, addEventListener: (_: string, ouvinte: () => void) => ouvintes.push(ouvinte) };
  vi.stubGlobal("matchMedia", () => consulta);
  return (novo: boolean) => {
    consulta.matches = novo;
    ouvintes.forEach((ouvinte) => ouvinte());
  };
}

beforeEach(() => {
  document.head.innerHTML = `<meta name="theme-color" content="${cores.abismo}" />`;
});
afterEach(() => vi.unstubAllGlobals());

describe("modo claro e escuro", () => {
  it.each([
    { salvo: null, aparelhoEscuro: false, esperado: "claro" },
    { salvo: null, aparelhoEscuro: true, esperado: "escuro" },
    { salvo: "claro", aparelhoEscuro: true, esperado: "claro" },
    { salvo: "escuro", aparelhoEscuro: false, esperado: "escuro" },
    { salvo: "roxo", aparelhoEscuro: true, esperado: "escuro" },
  ])("com $salvo guardado e aparelho escuro $aparelhoEscuro, abre no $esperado, igual em public/tema.js", ({ salvo, aparelhoEscuro, esperado }) => {
    simularAparelho(aparelhoEscuro);
    if (salvo) localStorage.setItem(CHAVE_TEMA, salvo);

    expect(lerTema()).toBe(esperado);

    new Function(lerArquivo("public/tema.js"))();
    expect(pagina.dataset.tema).toBe(esperado);
    expect(corDaBarra()).toBe((esperado === "escuro" ? coresEscuras : cores).abismo);
  });

  it("acompanha o aparelho até a pessoa escolher", () => {
    const trocarAparelho = simularAparelho(false);
    acompanharTema();
    expect(pagina.dataset.tema).toBe("claro");

    trocarAparelho(true);
    expect(pagina.dataset.tema).toBe("escuro");
    expect(corDaBarra()).toBe(coresEscuras.abismo);

    definirTema("claro");
    trocarAparelho(true);
    expect(pagina.dataset.tema).toBe("claro");
    expect(corDaBarra()).toBe(cores.abismo);
  });

  it("muda junto com outra aba", () => {
    simularAparelho(false);
    acompanharTema();

    localStorage.setItem(CHAVE_TEMA, "escuro");
    window.dispatchEvent(new StorageEvent("storage", { key: CHAVE_TEMA }));

    expect(pagina.dataset.tema).toBe("escuro");
  });

  it("sem localStorage, a escolha vale até fechar a página", () => {
    simularAparelho(false);
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("bloqueado");
      },
      setItem: () => {
        throw new Error("bloqueado");
      },
      clear: () => {},
    });

    definirTema("escuro");

    expect(lerTema()).toBe("escuro");
    expect(pagina.dataset.tema).toBe("escuro");
  });
});
