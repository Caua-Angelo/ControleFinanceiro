import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "./app";
import { api } from "./Services/ApiService";
import { PRAZO_DA_RESPOSTA } from "./Services/respostasRecentes";
import { entrarNaConta } from "./test/sessao";

// O teste usa os serviços de verdade, também o dos pagamentos de fatura.
vi.unmock("./Services/PagamentoFaturaService");

// O app inteiro, com os serviços de verdade e só a rede falsa, para contar as consultas de um passeio pelas telas.

const DADOS: Record<string, unknown> = {
  "/usuarios/me": { id: 1, nome: "Ana Teste", dataNascimento: "1995-04-10", email: "ana@teste.com", emailConfirmado: true, tema: "claro" },
  "/transacoes": [
    { id: 2, descricao: "Mercado", valor: 700, tipo: 2, usuarioId: 1, usuarioNome: "Ana", categoriaId: 1, categoriaDescricao: "Casa", finalidadeCategoria: 1, data: "2026-12-09T00:00:00", cartaoId: null },
    { id: 1, descricao: "Jantar", valor: 90, tipo: 2, usuarioId: 1, usuarioNome: "Ana", categoriaId: 1, categoriaDescricao: "Casa", finalidadeCategoria: 1, data: "2026-12-12T00:00:00", cartaoId: 10 },
  ],
  "/CompraParcelada": [
    {
      id: 1, descricao: "Notebook", valorTotal: 200, quantidadeParcelas: 2, dataCompra: "2026-12-03T00:00:00", cartaoId: 10, categoriaId: 1,
      parcelas: [
        { id: 12, numero: 2, valor: 100, dataVencimento: "2027-01-10T00:00:00", paga: false },
        { id: 11, numero: 1, valor: 100, dataVencimento: "2026-12-10T00:00:00", paga: false },
      ],
    },
  ],
  "/Cartao": [{ id: 10, nome: "Nubank", imagem: "nubank.png", diaFechamento: 28, diaVencimento: 5 }],
  "/categorias": [{ id: 1, descricao: "Casa", finalidade: 1 }],
  "/orcamentos": [{ categoriaId: 1, valor: 5000, percentual: null }],
  "/pagamentos-fatura": [],
  "/metas": [{ id: 1, nome: "Viagem", valor: 2000, guardado: 600, prazo: null, desde: "2026-12-01" }],
};

/** Uma tela que alterasse a lista recebida mudaria também a das outras: congelada, ela daria erro. */
function congelar<T>(valor: T): T {
  if (typeof valor === "object" && valor !== null) {
    Object.values(valor).forEach(congelar);
    Object.freeze(valor);
  }
  return valor;
}

let consultas: string[] = [];
const adaptadorOriginal = api.defaults.adapter;

/** As consultas feitas desde a última vez, sem a da versão, que só interessa ao dono. */
const novasConsultas = () => consultas.splice(0).filter((consulta) => consulta !== "get /versao");

const irPara = (endereco: string) =>
  act(async () => {
    window.history.pushState({}, "", endereco);
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
const resumoPronto = () => screen.findByRole("listitem", { name: "Viagem" }, { timeout: 5000 });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 20, 12, 0, 0) });
  consultas = [];
  entrarNaConta("1");
  api.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    const rota = config.url!;
    consultas.push(`${config.method} ${rota}`);
    if (config.method === "get" && !(rota in DADOS)) throw new AxiosError("404", "ERR_BAD_REQUEST", config);
    return { data: congelar(structuredClone(DADOS[rota])), status: 200, statusText: "", headers: {}, config };
  };
});
afterEach(() => {
  api.defaults.adapter = adaptadorOriginal;
  vi.useRealTimers();
  window.history.pushState({}, "", "/");
});

describe("App: consultas ao trocar de tela", () => {
  it("passa por todas as telas com as consultas da abertura", async () => {
    render(<App />);
    await resumoPronto();
    expect(novasConsultas().sort()).toEqual(Object.keys(DADOS).map((rota) => `get ${rota}`).sort());

    await irPara("/cartao");
    expect(await screen.findByText("Nubank")).toBeInTheDocument();
    await irPara("/");
    await resumoPronto();
    // Os dados já são os de agora: não há o que avisar.
    expect(screen.queryByText("Atualizando...")).not.toBeInTheDocument();

    await irPara("/perfil");
    expect(await screen.findByDisplayValue("Ana Teste")).toBeInTheDocument();
    await irPara("/imposto-de-renda");
    // A escolha do ano só existe depois que os lançamentos chegam.
    expect(await screen.findByLabelText("Ano")).toBeInTheDocument();
    await irPara("/");
    await resumoPronto();
    await userEvent.click(screen.getByRole("tab", { name: "Transações" }));
    expect((await screen.findAllByText("Mercado")).length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole("tab", { name: "Análise" }));
    await userEvent.click(screen.getByRole("tab", { name: "Visão geral" }));
    await resumoPronto();

    expect(novasConsultas()).toEqual([]);
  });

  it("busca de novo depois de 1 minuto, avisando na tela", async () => {
    render(<App />);
    await resumoPronto();
    await irPara("/perfil");
    await screen.findByDisplayValue("Ana Teste");
    novasConsultas();

    vi.setSystemTime(Date.now() + PRAZO_DA_RESPOSTA);
    await irPara("/");
    await resumoPronto();
    expect(screen.getByText("Atualizando...")).toBeInTheDocument();
    expect(novasConsultas()).toHaveLength(8);
  });

  it("busca de novo depois de uma gravação", async () => {
    render(<App />);
    await resumoPronto();
    await irPara("/perfil");
    await screen.findByDisplayValue("Ana Teste");
    novasConsultas();

    await userEvent.click(screen.getByRole("button", { name: /Salvar/ }));
    await vi.waitFor(() => expect(consultas).toContain("put /usuarios/me"));
    await irPara("/");
    await resumoPronto();
    expect(novasConsultas()).toHaveLength(9);
  });
});
