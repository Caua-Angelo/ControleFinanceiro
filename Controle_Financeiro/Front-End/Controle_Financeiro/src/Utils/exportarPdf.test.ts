import { describe, expect, it } from "vitest";

import { CATEGORIAS, DADOS } from "../test/dadosDoRelatorio";
import { textosDo } from "../test/lerExportados";
import { definirMoeda } from "./moeda";
import { gerarPdf, montarPdf } from "./exportarPdf";
import { montarRelatorio } from "./relatorio";

describe("gerarPdf", () => {
  it("mostra o período, os totais, as categorias e os lançamentos, com acentos", () => {
    const textos = textosDo(montarPdf(montarRelatorio(DADOS, CATEGORIAS, "2026-12")));

    expect(textos[0]).toBe("Octapod · Dezembro de 2026");
    for (const esperado of ["R$ 6.200,00", "R$ 560,45", "R$ 5.139,55", "Despesas por categoria", "Eletrônicos", "12/11/2026", "Notebook (1/2)", "Pão", "Página 1 de 1"]) {
      expect(textos).toContain(esperado);
    }
  });

  it("usa a moeda da conta, e o euro, fora das fontes do PDF, sai como EUR", () => {
    definirMoeda("USD");
    expect(textosDo(montarPdf(montarRelatorio(DADOS, CATEGORIAS, "2026-12")))).toContain("US$ 6.200,00");

    definirMoeda("EUR");
    const textos = textosDo(montarPdf(montarRelatorio(DADOS, CATEGORIAS, "2026-12")));
    expect(textos).toContain("EUR 6.200,00");
  });

  it("no ano, mostra cada mês e o total", () => {
    const textos = textosDo(montarPdf(montarRelatorio(DADOS, CATEGORIAS, "2026")));

    expect(textos).toEqual(expect.arrayContaining(["Novembro de 2026", "Total de 2026", "R$ 5.131,55"]));
  });

  it("uma lista longa continua na outra página, com o cabeçalho repetido e páginas numeradas", () => {
    const relatorio = montarRelatorio(DADOS, CATEGORIAS, "2026-12");
    relatorio.linhas = Array.from({ length: 100 }, (_, i) => ({ ...relatorio.linhas[0], descricao: `Compra ${i}` }));
    const pdf = montarPdf(relatorio);
    const textos = textosDo(pdf);
    const paginas = pdf.getNumberOfPages();

    expect(paginas).toBeGreaterThan(2);
    expect(textos.filter((t) => t === "Descrição")).toHaveLength(paginas);
    expect(textos).toEqual(expect.arrayContaining(["Compra 0", "Compra 99", `Página ${paginas} de ${paginas}`]));
  });

  it("troca por ? a letra que a fonte não tem e gera um arquivo PDF", () => {
    const relatorio = montarRelatorio(DADOS, CATEGORIAS, "2026-12");
    relatorio.linhas[0].descricao = "Curso 日本";

    expect(textosDo(montarPdf(relatorio))).toContain("Curso ??");
    expect(gerarPdf(relatorio).type).toBe("application/pdf");
  });
});
