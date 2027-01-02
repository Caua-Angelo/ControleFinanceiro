import { jsPDF } from "jspdf";
import { autoTable, type UserOptions } from "jspdf-autotable";

import { cores } from "../theme/cores";
import { formatarValor } from "./formatarValor";
import { NOTA_DO_RELATORIO, type Relatorio, type TotaisRelatorio } from "./relatorio";

const MARGEM = 14;

/** A fonte padrão do PDF só tem as letras do português e de outras línguas da Europa ocidental. */
// As fontes padrão do PDF só têm o Latin-1: o euro, que fica fora dele, vira "EUR", e o sinal de menos, um hífen.
export const paraPdf = (texto: string) => texto.normalize("NFC").replaceAll("€", "EUR").replaceAll("−", "-").replace(/[^\u0020-\u00FF]/g, "?");
export const dataCurta = (data: string) => data.split("-").reverse().join("/");
const valoresDe = (t: TotaisRelatorio) => [t.receitas, t.despesas, t.investimentos, t.saldo].map((valor) => formatarValor(valor));

/** Relatório em A4 com totais, despesas por categoria e todos os lançamentos. */
export function gerarPdf(relatorio: Relatorio): Blob {
  return montarPdf(relatorio).output("blob");
}

/** Documento A4 com título, notas e tabelas uma abaixo da outra. */
export function criarDocumento(titulo: string, notas: string[]) {
  const pdf = new jsPDF();
  const largura = pdf.internal.pageSize.getWidth();
  pdf.setProperties({ title: `Octapod - ${titulo}` });

  pdf.setFont("helvetica", "bold").setFontSize(18).setTextColor(cores.abismo);
  pdf.text(paraPdf(`Octapod · ${titulo}`), MARGEM, 20);
  pdf.setFont("helvetica", "normal").setFontSize(9).setTextColor(cores["texto-suave"]);
  let y = 26;
  for (const nota of notas) {
    const linhas: string[] = pdf.splitTextToSize(paraPdf(nota), largura - 2 * MARGEM);
    pdf.text(linhas, MARGEM, y);
    y += linhas.length * 4 + 2;
  }

  const tabela = (opcoes: UserOptions) => {
    autoTable(pdf, {
      startY: y,
      margin: { left: MARGEM, right: MARGEM, bottom: 18 },
      theme: "striped",
      styles: { fontSize: 9, textColor: cores.abismo, cellPadding: 1.8 },
      headStyles: { fillColor: cores.tinta, textColor: cores.branco },
      footStyles: { fillColor: cores.espuma, textColor: cores.abismo },
      showFoot: "lastPage",
      didDrawPage: ({ cursor }) => {
        if (cursor) y = cursor.y + 8;
      },
      ...opcoes,
    });
  };

  const numerarPaginas = () => {
    const paginas = pdf.getNumberOfPages();
    for (let pagina = 1; pagina <= paginas; pagina++) {
      pdf.setPage(pagina).setFont("helvetica", "normal").setFontSize(8).setTextColor(cores["texto-suave"]);
      pdf.text(`Página ${pagina} de ${paginas}`, largura - MARGEM, pdf.internal.pageSize.getHeight() - 9, { align: "right" });
    }
  };

  return { pdf, tabela, numerarPaginas };
}

/** Alinha à direita por célula, porque o alinhamento por coluna não vale para o cabeçalho e o rodapé da tabela. */
export const alinhar = (colunas: number[]): UserOptions => ({
  didParseCell: ({ column, cell }) => {
    if (colunas.includes(column.index)) cell.styles.halign = "right";
  },
});

export function montarPdf({ titulo, totais, meses, categorias, linhas }: Relatorio): jsPDF {
  const { pdf, tabela, numerarPaginas } = criarDocumento(titulo, [NOTA_DO_RELATORIO]);

  tabela({
    head: [["Período", "Receitas", "Despesas", "Investimentos", "Saldo"]],
    body: meses.length > 0 ? meses.map((mes) => [mes.nome, ...valoresDe(mes)].map(paraPdf)) : [[titulo, ...valoresDe(totais)].map(paraPdf)],
    foot: meses.length > 0 ? [[`Total de ${titulo}`, ...valoresDe(totais)].map(paraPdf)] : undefined,
    ...alinhar([1, 2, 3, 4]),
  });

  if (categorias.length > 0) {
    tabela({
      head: [["Despesas por categoria", "Valor"]],
      body: categorias.map((categoria) => [categoria.nome || "Sem categoria", formatarValor(categoria.valor)].map(paraPdf)),
      ...alinhar([1]),
    });
  }

  tabela({
    head: [["Data", "Descrição", "Tipo", "Categoria", "Cartão", "Valor"]],
    body: linhas.map((linha) =>
      [dataCurta(linha.data), linha.descricao, linha.tipo, linha.categoria, linha.cartao, formatarValor(linha.valor)].map(paraPdf),
    ),
    ...alinhar([5]),
    columnStyles: { 0: { cellWidth: 21 }, 2: { cellWidth: 23 }, 5: { cellWidth: 29 } },
  });

  numerarPaginas();
  return pdf;
}
