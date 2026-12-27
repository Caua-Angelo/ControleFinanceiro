import { describe, expect, it } from "vitest";

import { abaDaUrl, idDaAba, idDoPainel, valorSemCentavos } from "./resumo";

const normalizar = (texto: string) => texto.replace(/\s/g, " ");

describe("regras do Resumo", () => {
  it("lê a aba da URL e volta para Visão geral com valor desconhecido", () => {
    expect(abaDaUrl(null)).toBe("visao-geral");
    expect(abaDaUrl("cartoes")).toBe("cartoes");
    expect(abaDaUrl("transacoes")).toBe("transacoes");
    expect(abaDaUrl("analise")).toBe("analise");
    expect(abaDaUrl("investimentos")).toBe("investimentos");
    // A aba Evolução saiu: o link antigo cai na Visão geral.
    expect(abaDaUrl("evolucao")).toBe("visao-geral");
    expect(abaDaUrl("qualquer")).toBe("visao-geral");
    expect(idDaAba("cartoes")).toBe("aba-cartoes");
    expect(idDoPainel("cartoes")).toBe("painel-cartoes");
  });

  it("escreve o total da aba Cartões sem centavos", () => {
    expect(normalizar(valorSemCentavos(1210.15))).toBe("R$ 1.210");
    expect(normalizar(valorSemCentavos(0))).toBe("R$ 0");
    expect(valorSemCentavos(1210.15, { oculto: true })).toBe("R$ ••••");
  });
});
