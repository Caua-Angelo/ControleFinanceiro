import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { entrarNaConta } from "../test/sessao";
import { definirMoeda } from "../Utils/moeda";
import { useCotacoes } from "../Utils/useCotacoes";
import { api } from "./ApiService";
import { enderecoDoLogo } from "./CotacaoService";
import { descartarRespostas } from "./respostasRecentes";

const RESPOSTA = { buscadosEm: "2027-01-04T14:30:00Z", precos: { PETR4: 41.8 }, semLogo: ["XPTO3"] };
const buscar = vi.spyOn(api, "get");

beforeEach(() => {
  entrarNaConta("1");
  descartarRespostas();
  buscar.mockReset();
});
afterEach(() => act(() => definirMoeda("BRL")));

describe("cotações", () => {
  it("busca a lista inteira, sem dizer quais ativos a pessoa tem", async () => {
    buscar.mockResolvedValue({ data: RESPOSTA });
    const { result } = renderHook(useCotacoes);
    expect(result.current).toMatchObject({ situacao: "buscando", precos: {} });

    await waitFor(() => expect(result.current).toMatchObject({ situacao: "prontas", ...RESPOSTA }));
    expect(buscar.mock.calls).toEqual([["/cotacoes"]]);
  });

  it("quando falha ou a API ainda não tem preço, fica sem preços", async () => {
    buscar.mockRejectedValueOnce(new Error("fora do ar"));
    const falhou = renderHook(useCotacoes);
    await waitFor(() => expect(falhou.result.current).toMatchObject({ situacao: "falhou", precos: {} }));

    buscar.mockResolvedValue({ data: { buscadosEm: null, precos: {}, semLogo: [] } });
    const vazia = renderHook(useCotacoes);
    await waitFor(() => expect(vazia.result.current.situacao).toBe("falhou"));
  });

  it("não usa o preço em real numa conta em outra moeda", async () => {
    buscar.mockResolvedValue({ data: RESPOSTA });
    act(() => definirMoeda("USD"));
    const { result } = renderHook(useCotacoes);
    await waitFor(() => expect(result.current).toMatchObject({ situacao: "outra-moeda", precos: {}, semLogo: ["XPTO3"] }));
  });

  it("pede o logo à API do Octapod", () => {
    expect(enderecoDoLogo("PETR4")).toBe(`${api.defaults.baseURL ?? ""}/cotacoes/logos/PETR4`);
  });
});
