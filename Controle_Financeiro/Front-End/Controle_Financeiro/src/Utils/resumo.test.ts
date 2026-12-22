import { describe, expect, it } from "vitest";

import { abaDaUrl, idDaAba, idDoPainel, nomesDasCompras, percentualDaReceita, valorSemCentavos } from "./resumo";

const normalizar = (texto: string) => texto.replace(/\s/g, " ");

describe("regras do Resumo", () => {
  it("lê a aba da URL e volta para Visão geral com valor desconhecido", () => {
    expect(abaDaUrl(null)).toBe("visao-geral");
    expect(abaDaUrl("cartoes")).toBe("cartoes");
    expect(abaDaUrl("transacoes")).toBe("transacoes");
    // A aba Evolução saiu: o link antigo cai na Visão geral.
    expect(abaDaUrl("evolucao")).toBe("visao-geral");
    expect(abaDaUrl("qualquer")).toBe("visao-geral");
    expect(idDaAba("cartoes")).toBe("aba-cartoes");
    expect(idDoPainel("cartoes")).toBe("painel-cartoes");
  });

  it("calcula o percentual da receita gasto e não mostra sem receita", () => {
    expect(percentualDaReceita(6200, 2900)).toBe(47);
    expect(percentualDaReceita(1000, 1500)).toBe(150);
    expect(percentualDaReceita(0, 500)).toBeNull();
  });

  it("escreve o total da aba Cartões sem centavos", () => {
    expect(normalizar(valorSemCentavos(1210.15))).toBe("R$ 1.210");
    expect(normalizar(valorSemCentavos(0))).toBe("R$ 0");
    expect(valorSemCentavos(1210.15, { oculto: true })).toBe("R$ ••••");
  });

  it("junta os nomes das compras da fatura sem repetir", () => {
    const faturas = [
      { compras: [{ descricaoCompra: "Notebook" }, { descricaoCompra: "Jantar" }] },
      { compras: [{ descricaoCompra: "Feira" }, { descricaoCompra: "Notebook" }, { descricaoCompra: "Uber" }] },
    ];
    expect(nomesDasCompras(faturas)).toBe("Notebook · Jantar · Feira · +1");
    expect(nomesDasCompras([])).toBe("");
  });
});
