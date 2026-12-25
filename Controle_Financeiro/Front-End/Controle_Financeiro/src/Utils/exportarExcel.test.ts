import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { CATEGORIAS, DADOS } from "../test/dadosDoRelatorio";
import { abrirExcel, lerBytes, serie } from "../test/lerExportados";
import { gerarExcel } from "./exportarExcel";
import { montarRelatorio } from "./relatorio";

async function abrir(periodo: string) {
  const { nomes, abas } = await abrirExcel(await gerarExcel(montarRelatorio(DADOS, CATEGORIAS, periodo)));
  return { nomes, resumo: abas[0], lancamentos: abas[1] };
}

describe("gerarExcel", () => {
  it("no mês, grava as duas abas com datas e valores numéricos", async () => {
    const { nomes, resumo, lancamentos } = await abrir("2026-12");

    expect(nomes).toEqual(["Resumo", "Lançamentos"]);
    expect(resumo).toContainEqual(["Dezembro de 2026", 6200, 560.45, 500, 5139.55]);
    expect(resumo).toContainEqual(["Eletrônicos", 350]);
    expect(lancamentos[0]).toEqual(["Data", "Descrição", "Tipo", "Categoria", "Cartão", "Valor"]);
    expect(lancamentos[1]).toEqual([serie("2026-11-12"), "Jantar", "Despesa", "Lazer", "Nubank", 210.15]);
    expect(lancamentos).toHaveLength(7);
  });

  it("no ano, separa os meses e diz em qual cada lançamento conta", async () => {
    const { resumo, lancamentos } = await abrir("2026");

    expect(resumo).toContainEqual(["Novembro de 2026", 0, 8, 0, -8]);
    expect(resumo).toContainEqual(["Total de 2026", 6200, 568.45, 500, 5131.55]);
    expect(lancamentos[0][0]).toBe("Conta no mês");
    // O texto que começa com "+" continua texto, e não vira fórmula.
    expect(lancamentos[1]).toEqual(["11/2026", serie("2026-11-02"), "+1 café", "Despesa", "Lazer", 8]);
    expect(lancamentos[2].slice(0, 3)).toEqual(["12/2026", serie("2026-11-12"), "Jantar"]);
  });

  it("uma descrição com cara de fórmula é gravada como texto", async () => {
    const relatorio = montarRelatorio(DADOS, CATEGORIAS, "2026-11");
    relatorio.linhas[0].descricao = "=1+1";
    const partes = unzipSync(await lerBytes(await gerarExcel(relatorio)));

    expect(strFromU8(partes["xl/sharedStrings.xml"])).toContain("=1+1");
    expect(strFromU8(partes["xl/worksheets/sheet2.xml"])).not.toContain("<f>");
  });
});
