import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { dadosComMesesApertados, dadosFicticios, TOKEN_FICTICIO } from "./apiFicticia";

const HOJE = new Date(2026, 0, 31);
const dados = dadosFicticios(HOJE);
type Lancamento = { id: number; data: string; tipo: number; finalidadeCategoria: number };
const transacoes = dados["/transacoes"] as Lancamento[];

describe("dadosFicticios", () => {
  it("responde a todas as listas que o site consulta", () => {
    const servicos = readdirSync("src/Services").filter((nome) => nome.endsWith(".ts") && !nome.includes(".test."));
    const consultas = servicos.flatMap((nome) =>
      [...readFileSync(`src/Services/${nome}`, "utf-8").matchAll(/api\.get(?:<.+>)?\("([^"]+)"/g)].map(([, caminho]) => caminho),
    );

    expect(consultas).toContain("/transacoes");
    expect(Object.keys(dados)).toEqual(expect.arrayContaining(consultas));
  });

  it("tem lançamentos no mês de hoje e nos seis anteriores, e proventos a receber, mesmo no dia 31 e na virada do ano", () => {
    const meses = new Set(transacoes.map(({ data }) => data.slice(0, 7)));

    expect([...meses]).toEqual(["2026-01", "2025-12", "2025-11", "2025-10", "2025-09", "2025-08", "2025-07", "2026-02", "2026-03", "2026-05"]);
  });

  it("não repete id e tem receita, despesa e investimento", () => {
    expect(new Set(transacoes.map(({ id }) => id)).size).toBe(transacoes.length);
    expect(new Set(transacoes.map(({ tipo, finalidadeCategoria }) => `${tipo}-${finalidadeCategoria}`))).toEqual(new Set(["1-2", "2-1", "3-3"]));
  });

  it("tem uma compra com parcela paga e parcela deste mês em aberto", () => {
    const [compra] = dados["/CompraParcelada"] as { parcelas: { dataVencimento: string; paga: boolean }[] }[];

    expect(compra.parcelas[0].paga).toBe(true);
    expect(compra.parcelas.find(({ paga }) => !paga)?.dataVencimento).toBe("2026-01-10T00:00:00");
  });
});

it("os meses apertados são os 24 fechados antes de hoje, com um por ano sem investimento", () => {
  const lancamentos = dadosComMesesApertados(HOJE)["/transacoes"] as Lancamento[];
  const meses = (tipo: number) => lancamentos.filter((lancamento) => lancamento.tipo === tipo).map(({ data }) => data.slice(0, 7));

  expect(meses(2)).toHaveLength(24);
  expect([meses(2)[0], meses(2)[23]]).toEqual(["2024-01", "2025-12"]);
  expect(meses(3)).not.toContain("2025-10");
  expect(meses(3)).not.toContain("2024-10");
});

it("os proventos apertados vão de 12 meses atrás a 12 meses à frente", () => {
  const proventos = (dadosComMesesApertados(HOJE)["/transacoes"] as Lancamento[]).filter(({ tipo }) => tipo === 1);

  expect(proventos[0].data.slice(0, 7)).toBe("2025-01");
  expect(proventos[proventos.length - 1].data.slice(0, 7)).toBe("2027-01");
});

it("o login fictício não tem assinatura", () => {
  const [cabecalho] = TOKEN_FICTICIO.split(".");
  expect(JSON.parse(Buffer.from(cabecalho, "base64url").toString())).toEqual({ alg: "none" });
});
