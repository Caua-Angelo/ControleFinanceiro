import { afterEach, describe, expect, it, vi } from "vitest";

import { chavesGuardadas, entrarComDadosGuardados, entrarNaConta, tokenDaConta } from "../test/sessao";
import { limparSessao } from "./sessao";
import { contaAberta } from "./token";
import { guardarUltimosDados, lerUltimosDados } from "./ultimosDados";

const METAS = [{ id: 1, nome: "Viagem", valor: 2000, guardado: 600, desde: "2026-12-01", prazo: null }];
const CHAVE = "ultimos-dados-metas";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("contaAberta", () => {
  it("lê o número da conta e ignora login vencido, sem conta ou estragado", () => {
    expect(contaAberta()).toBeNull();
    entrarNaConta("7");
    expect(contaAberta()).toBe("7");

    for (const token of [tokenDaConta("7", 1), `a.${btoa('{"exp":4102444800}')}.c`, "x"]) {
      localStorage.setItem("token", token);
      expect(contaAberta()).toBeNull();
    }
  });
});

describe("últimos dados", () => {
  it("devolve o que foi guardado, com a hora", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 26, 14, 30) });
    entrarNaConta("1");
    guardarUltimosDados("metas", { metas: METAS }, "1");

    expect(lerUltimosDados("metas")).toEqual({ metas: METAS, quando: new Date(2026, 11, 26, 14, 30).getTime() });
    expect(lerUltimosDados("lancamentos")).toBeNull();
  });

  it("de outra conta não aparece e é apagado", () => {
    entrarComDadosGuardados();
    entrarNaConta("2");

    expect(lerUltimosDados("metas")).toBeNull();
    expect(chavesGuardadas()).toEqual([]);
  });

  it("com o login vencido não aparece e é apagado", () => {
    entrarComDadosGuardados();
    localStorage.setItem("token", tokenDaConta("1", 1));

    expect(lerUltimosDados("metas")).toBeNull();
    expect(chavesGuardadas()).toEqual([]);
  });

  it.each([
    ["outro formato", (copia: object) => JSON.stringify({ ...copia, formato: 0 })],
    ["sem a lista", (copia: object) => JSON.stringify({ ...copia, metas: undefined })],
    ["sem a hora", (copia: object) => JSON.stringify({ ...copia, quando: undefined })],
    ["texto cortado", (copia: object) => JSON.stringify(copia).slice(0, -5)],
  ])("cópia estragada (%s) é descartada", (_, estragar) => {
    entrarComDadosGuardados();
    localStorage.setItem(CHAVE, estragar(JSON.parse(localStorage.getItem(CHAVE)!)));

    expect(lerUltimosDados("metas")).toBeNull();
    expect(chavesGuardadas()).toEqual([]);
  });

  it("uma resposta que chega depois de sair ou de trocar de conta não é guardada", () => {
    guardarUltimosDados("metas", { metas: METAS }, "1");
    guardarUltimosDados("metas", { metas: METAS }, null);
    entrarNaConta("2");
    guardarUltimosDados("metas", { metas: METAS }, "1");

    expect(chavesGuardadas()).toEqual([]);
  });

  it("quando não cabe, apaga a cópia velha e segue sem erro", () => {
    entrarComDadosGuardados();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("cheio", "QuotaExceededError");
    });

    guardarUltimosDados("metas", { metas: METAS }, "1");

    expect(chavesGuardadas()).toEqual([]);
  });

  it("sem localStorage, funciona como se não houvesse cópia", () => {
    for (const metodo of ["getItem", "setItem", "removeItem"] as const) {
      vi.spyOn(Storage.prototype, metodo).mockImplementation(() => {
        throw new DOMException("bloqueado", "SecurityError");
      });
    }

    expect(lerUltimosDados("metas")).toBeNull();
    expect(() => guardarUltimosDados("metas", { metas: METAS }, "1")).not.toThrow();
  });

  it("limpar a sessão apaga o login e todas as partes", () => {
    entrarComDadosGuardados();
    guardarUltimosDados("limites", { limites: [], categorias: [] }, "1");
    guardarUltimosDados("lancamentos", { transacoes: [], comprasParceladas: [], cartoes: [], pagamentosFatura: [] }, "1");
    expect(chavesGuardadas()).toHaveLength(3);

    limparSessao();

    expect(chavesGuardadas()).toEqual([]);
    expect(localStorage.getItem("token")).toBeNull();
  });
});
