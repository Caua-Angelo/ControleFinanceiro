import type { jsPDF } from "jspdf";

import { alinhar, criarDocumento, dataCurta, paraPdf } from "./exportarPdf";
import { formatarValor } from "./formatarValor";
import { avisoDaCompra, avisosDoImposto, gastosMarcados, type ResumoImposto } from "./impostoDeRenda";

/** Resumo do ano em A4, só com os gastos marcados. */
export function gerarImpostoPdf(resumo: ResumoImposto, desmarcados: ReadonlySet<string>): Blob {
  return montarImpostoPdf(resumo, desmarcados).output("blob");
}

export function montarImpostoPdf(resumo: ResumoImposto, desmarcados: ReadonlySet<string>): jsPDF {
  const avisos = avisosDoImposto(resumo);
  const { marcados, saude, educacao, total } = gastosMarcados(resumo.gastos, desmarcados);
  const { proventos, vendas } = resumo;
  const { pdf, tabela, numerarPaginas } = criarDocumento(`Imposto de renda ${resumo.ano}`, [
    avisos.geral,
    avisos.limites,
    avisos.proventos,
    `Vendas: valor vendido, não o lucro. ${avisos.vendas}`,
    ...(vendas.acimaDoLimite ? [avisos.vendasNoAno] : []),
    `Despesas dedutíveis: ${avisos.gastos}`,
    avisos.educacaoAcima,
  ]);
  const linhas = (corpo: string[][]) => corpo.map((linha) => linha.map(paraPdf));

  tabela({
    head: [["Resumo do ano", "Valor"]],
    body: linhas([
      ["Proventos", formatarValor(proventos.total)],
      ["Vendas", formatarValor(vendas.total)],
      ["Saúde", formatarValor(saude)],
      ["Educação", formatarValor(educacao)],
      ["Total dedutível", formatarValor(total)],
      ...resumo.outros.map(({ nome, valor }) => [nome === "Salário" ? `Salário (${avisos.salario})` : nome, formatarValor(valor)]),
    ]),
    ...alinhar([1]),
  });

  if (proventos.ativos.length > 0) {
    tabela({
      head: [["Proventos por ativo", "Pagamentos", "Valor"]],
      body: linhas(proventos.ativos.map((ativo) => [ativo.nome, String(ativo.pagamentos), formatarValor(ativo.valor)])),
      foot: [["Total", "", formatarValor(proventos.total)].map(paraPdf)],
      ...alinhar([1, 2]),
    });
  }

  if (vendas.meses.length > 0) {
    tabela({
      head: [["Vendas por mês", "Itens", "Valor"]],
      body: linhas(
        vendas.meses.map((mes) => [
          mes.nome,
          mes.itens.map((item) => `${item.descricao} (${dataCurta(item.data)}, ${formatarValor(item.valor)})`).join("; ") +
            (mes.acimaDoLimite ? `. ${avisos.vendasNoMes}` : ""),
          formatarValor(mes.total),
        ]),
      ),
      foot: [["Total", "", formatarValor(vendas.total)].map(paraPdf)],
      columnStyles: { 0: { cellWidth: 30 }, 2: { cellWidth: 29 } },
      ...alinhar([2]),
    });
  }

  if (marcados.length > 0) {
    tabela({
      head: [["Data", "Despesa dedutível", "Grupo", "Cartão", "Valor"]],
      body: linhas(
        marcados.map((gasto) => [
          dataCurta(gasto.data),
          [gasto.descricao, avisoDaCompra(gasto)].filter(Boolean).join(". "),
          gasto.grupo,
          gasto.cartao,
          formatarValor(gasto.valor),
        ]),
      ),
      foot: [["Total", "", "", "", formatarValor(total)].map(paraPdf)],
      columnStyles: { 0: { cellWidth: 21 }, 4: { cellWidth: 29 } },
      ...alinhar([4]),
    });
  }

  numerarPaginas();
  return pdf;
}
