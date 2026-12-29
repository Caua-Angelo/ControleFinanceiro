import type { jsPDF } from "jspdf";

import { alinhar, criarDocumento, dataCurta, paraPdf } from "./exportarPdf";
import { formatarValor } from "./formatarValor";

/** A declaração é em reais, qualquer que seja a moeda da conta. */
const reais = (valor: number) => formatarValor(valor, { moeda: "BRL" });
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
      ["Proventos", reais(proventos.total)],
      ["Vendas", reais(vendas.total)],
      ["Saúde", reais(saude)],
      ["Educação", reais(educacao)],
      ["Total dedutível", reais(total)],
      ...resumo.outros.map(({ nome, valor }) => [nome === "Salário" ? `Salário (${avisos.salario})` : nome, reais(valor)]),
    ]),
    ...alinhar([1]),
  });

  if (proventos.ativos.length > 0) {
    tabela({
      head: [["Proventos por ativo", "Pagamentos", "Valor"]],
      body: linhas(proventos.ativos.map((ativo) => [ativo.nome, String(ativo.pagamentos), reais(ativo.valor)])),
      foot: [["Total", "", reais(proventos.total)].map(paraPdf)],
      ...alinhar([1, 2]),
    });
  }

  if (vendas.meses.length > 0) {
    tabela({
      head: [["Vendas por mês", "Itens", "Valor"]],
      body: linhas(
        vendas.meses.map((mes) => [
          mes.nome,
          mes.itens.map((item) => `${item.descricao} (${dataCurta(item.data)}, ${reais(item.valor)})`).join("; ") +
            (mes.acimaDoLimite ? `. ${avisos.vendasNoMes}` : ""),
          reais(mes.total),
        ]),
      ),
      foot: [["Total", "", reais(vendas.total)].map(paraPdf)],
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
          reais(gasto.valor),
        ]),
      ),
      foot: [["Total", "", "", "", reais(total)].map(paraPdf)],
      columnStyles: { 0: { cellWidth: 21 }, 4: { cellWidth: 29 } },
      ...alinhar([4]),
    });
  }

  numerarPaginas();
  return pdf;
}
