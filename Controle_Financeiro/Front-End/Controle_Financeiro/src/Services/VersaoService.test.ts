import { afterEach, describe, expect, it, vi } from "vitest";
import { buscarCommitDoSite, buscarMudanca, lerMudanca, PASTA_API, PASTA_SITE, temMudancaPendente } from "./VersaoService";

function responder(corpo: unknown, status = 200) {
  const fetchFalso = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(corpo), { status }));
  vi.stubGlobal("fetch", fetchFalso);
  return fetchFalso;
}

const commit = (message: string) => ({ sha: "abc", commit: { message, committer: { date: "2026-12-23T08:32:55Z" } } });

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("VersaoService", () => {
  it("lê o número e o título do PR em um merge", () => {
    const mudanca = lerMudanca(commit("Merge pull request #75 from Caua-Angelo/feature/x\n\nfeat: limita tentativas de login"));

    expect(mudanca).toEqual({ commit: "abc", titulo: "Limita tentativas de login", pr: 75, data: "2026-12-23T08:32:55Z" });
  });

  it("em um commit sem PR, usa a primeira linha", () => {
    expect(lerMudanca(commit("fix(api): corrige a rota\n\nDetalhes"))).toMatchObject({ titulo: "Corrige a rota", pr: null });
  });

  it("só conta como pendente a mudança na pasta daquela parte", async () => {
    responder({ files: [{ filename: `${PASTA_SITE}Controle_Financeiro/src/app.tsx` }] });

    expect(await temMudancaPendente("a", "b", PASTA_SITE)).toBe(true);
    expect(await temMudancaPendente("a", "b", PASTA_API)).toBe(false);
  });

  it("não consulta o GitHub quando a versão publicada já é a da main", async () => {
    const fetchFalso = responder({});

    expect(await temMudancaPendente("a", "a", PASTA_API)).toBe(false);
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("não envia o token da conta para o GitHub", async () => {
    localStorage.setItem("token", "segredo");
    const fetchFalso = responder(commit("feat: x"));

    await buscarMudanca("main");

    expect(JSON.stringify(fetchFalso.mock.calls)).not.toMatch(/segredo|authorization/i);
  });

  it("sem o arquivo de versão, o commit do site fica nulo", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<!doctype html>")));

    expect(await buscarCommitDoSite()).toBeNull();
  });
});
