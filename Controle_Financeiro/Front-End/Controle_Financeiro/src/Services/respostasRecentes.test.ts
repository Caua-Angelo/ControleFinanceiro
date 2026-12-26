import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { entrarNaConta } from "../test/sessao";
import { limparSessao } from "../Utils/sessao";
import { descartarRespostas, horaDosDados, PRAZO_DA_RESPOSTA, reaproveitar, temRespostaRecente } from "./respostasRecentes";

const AGORA = new Date(2026, 11, 26, 12, 0, 0).getTime();

/** Uma busca que só responde quando o teste mandar. */
function buscaPresa() {
  let responder!: (dados: string[]) => void;
  const buscar = vi.fn(() => new Promise<string[]>((resolve) => (responder = resolve)));
  return { buscar, responder: (dados: string[]) => responder(dados) };
}

beforeEach(() => {
  vi.useFakeTimers({ now: AGORA });
  entrarNaConta("1");
});
afterEach(() => {
  vi.useRealTimers();
});

describe("respostasRecentes", () => {
  it("reaproveita a resposta por 1 minuto e depois busca de novo", async () => {
    const buscar = vi.fn(async () => ["a"]);
    const primeira = await reaproveitar("/metas", buscar);

    vi.setSystemTime(AGORA + PRAZO_DA_RESPOSTA - 1);
    expect(await reaproveitar("/metas", buscar)).toBe(primeira);
    expect(temRespostaRecente("/metas")).toBe(true);
    expect(buscar).toHaveBeenCalledTimes(1);

    vi.setSystemTime(AGORA + PRAZO_DA_RESPOSTA);
    expect(temRespostaRecente("/metas")).toBe(false);
    await reaproveitar("/metas", buscar);
    expect(buscar).toHaveBeenCalledTimes(2);
  });

  it("guarda cada rota separada", async () => {
    await reaproveitar("/metas", async () => ["meta"]);

    expect(await reaproveitar("/Cartao", async () => ["cartão"])).toEqual(["cartão"]);
    expect(temRespostaRecente("/metas", "/Cartao")).toBe(true);
    expect(temRespostaRecente("/metas", "/categorias")).toBe(false);
  });

  it("consultas iguais ao mesmo tempo viram uma só", async () => {
    const { buscar, responder } = buscaPresa();
    const juntas = Promise.all([reaproveitar("/metas", buscar), reaproveitar("/metas", buscar)]);
    expect(temRespostaRecente("/metas")).toBe(false);
    responder(["a"]);

    expect(await juntas).toEqual([["a"], ["a"]]);
    expect(buscar).toHaveBeenCalledTimes(1);
  });

  it("não guarda uma falha", async () => {
    await expect(reaproveitar("/metas", () => Promise.reject(new Error("fora do ar")))).rejects.toThrow("fora do ar");

    expect(await reaproveitar("/metas", async () => ["a"])).toEqual(["a"]);
  });

  it("uma leitura que começou antes do descarte não é guardada", async () => {
    const { buscar, responder } = buscaPresa();
    const antiga = reaproveitar("/metas", buscar);
    descartarRespostas();
    const nova = reaproveitar("/metas", async () => ["nova"]);
    responder(["antiga"]);

    expect(await antiga).toEqual(["antiga"]);
    await nova;
    expect(await reaproveitar("/metas", async () => ["outra"])).toEqual(["nova"]);
  });

  it("a falha de uma leitura antiga não apaga a resposta nova", async () => {
    let falhar!: (erro: Error) => void;
    const antiga = reaproveitar("/metas", () => new Promise((_, reject) => (falhar = reject)));
    descartarRespostas();
    await reaproveitar("/metas", async () => ["nova"]);
    falhar(new Error("fora do ar"));

    await expect(antiga).rejects.toThrow();
    expect(temRespostaRecente("/metas")).toBe(true);
  });

  it("outra conta não recebe a resposta da anterior, e sair apaga tudo", async () => {
    await reaproveitar("/metas", async () => ["da conta 1"]);
    entrarNaConta("2");
    expect(temRespostaRecente("/metas")).toBe(false);
    expect(await reaproveitar("/metas", async () => ["da conta 2"])).toEqual(["da conta 2"]);

    limparSessao();
    entrarNaConta("2");
    expect(temRespostaRecente("/metas")).toBe(false);
  });

  it("sem login, busca sempre", async () => {
    localStorage.clear();
    const buscar = vi.fn(async () => ["a"]);
    await reaproveitar("/metas", buscar);
    await reaproveitar("/metas", buscar);

    expect(buscar).toHaveBeenCalledTimes(2);
  });

  it("a hora dos dados é a da resposta, e não a da reutilização", async () => {
    const metas = await reaproveitar("/metas", async () => ["a"]);
    vi.setSystemTime(AGORA + 40_000);
    const cartoes = await reaproveitar("/Cartao", async () => ["b"]);

    expect(horaDosDados(cartoes)).toBe(AGORA + 40_000);
    expect(horaDosDados(cartoes, metas)).toBe(AGORA);
  });
});
