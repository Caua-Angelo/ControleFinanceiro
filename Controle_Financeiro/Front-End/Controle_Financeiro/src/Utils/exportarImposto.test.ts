import { describe, expect, it } from "vitest";

import { CATEGORIAS_IMPOSTO, DADOS_IMPOSTO } from "../test/dadosDoImposto";
import { abrirExcel, serie, textosDo } from "../test/lerExportados";
import { montarResumoImposto } from "./impostoDeRenda";
import { definirMoeda } from "./moeda";
import { gerarImpostoExcel } from "./impostoExcel";
import { gerarImpostoPdf, montarImpostoPdf } from "./impostoPdf";

const de2026 = montarResumoImposto(DADOS_IMPOSTO, CATEGORIAS_IMPOSTO, "2026");
const de2027 = montarResumoImposto(DADOS_IMPOSTO, CATEGORIAS_IMPOSTO, "2027");
const semFarmacia = new Set([de2026.gastos.find((g) => g.descricao === "Farmácia")!.chave]);

describe("Excel do imposto de renda", () => {
  it("traz os totais, os avisos e só os gastos marcados", async () => {
    const { nomes, abas } = await abrirExcel(await gerarImpostoExcel(de2026, semFarmacia));
    const [resumo, proventos, vendas, gastos] = abas;

    expect(nomes).toEqual(["Resumo", "Proventos", "Vendas", "Despesas dedutíveis"]);
    expect(resumo[0]).toEqual(["Octapod · Imposto de renda 2026"]);
    expect(resumo[1][0]).toMatch(/Não substitui os informes/);
    expect(resumo.map((linha) => linha.slice(0, 2))).toEqual(
      expect.arrayContaining([["Proventos", 34.6], ["Vendas", 40000.01], ["Saúde", 250], ["Educação", 4100], ["Total dedutível", 4350], ["Salário", 5500]]),
    );
    expect(proventos[1]).toEqual(["PETR4", 2, 25.5]);
    expect(vendas).toContainEqual(["Outubro", serie("2026-10-08"), "BTC", 20000]);
    expect(vendas.at(-1)).toEqual(["Total de Outubro", "Passou de R$ 20.000. Confira se há imposto a pagar.", 20000.01]);
    expect(gastos.flat()).toContain("Consulta");
    expect(gastos.flat()).not.toContain("Farmácia");
  });

  it("leva o aviso da compra feita em outro ano", async () => {
    const { abas } = await abrirExcel(await gerarImpostoExcel(de2027, new Set()));
    expect(abas[3][1]).toEqual(["Saúde", serie("2026-12-20"), "Dentista", "Nubank", 180, "Compra feita em 2026. Confira em que ano declarar."]);
  });
});

describe("PDF do imposto de renda", () => {
  it("traz os totais, os avisos e só os gastos marcados", () => {
    const textos = textosDo(montarImpostoPdf(de2026, semFarmacia));

    expect(textos[0]).toBe("Octapod · Imposto de renda 2026");
    for (const esperado of ["R$ 34,60", "R$ 40.000,01", "R$ 250,00", "R$ 4.100,00", "R$ 4.350,00", "Consulta", "Página 1 de 1"]) {
      expect(textos).toContain(esperado);
    }
    expect(textos.join(" ")).toMatch(/Não substitui os informes/);
    expect(textos.join(" ")).toMatch(/Passou de R\$ 20\.000/);
    expect(textos).not.toContain("Farmácia");
  });

  it("fica em reais, qualquer que seja a moeda da conta", () => {
    definirMoeda("USD");
    const textos = textosDo(montarImpostoPdf(de2026, semFarmacia));

    expect(textos).toContain("R$ 34,60");
    expect(textos.join(" ")).not.toMatch(/US\$/);
  });

  it("gera o arquivo de um ano quase vazio", () => {
    const vazio = montarResumoImposto(DADOS_IMPOSTO, CATEGORIAS_IMPOSTO, "2024");
    expect(gerarImpostoPdf(vazio, new Set()).type).toBe("application/pdf");
  });
});
