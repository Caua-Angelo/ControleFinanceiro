// Esta versão não usa Web Workers, que a política de conteúdo do site bloqueia.
import writeExcelFile, { type Cell, type Row } from "write-excel-file/universal-single-thread";

import { cores } from "../theme/cores";
import { NOTA_DO_RELATORIO, type Relatorio, type TotaisRelatorio } from "./relatorio";

const FORMATO_VALOR = "#,##0.00";

export const titulo = (value: string): Cell => ({ value, type: String, fontWeight: "bold", fontSize: 14 });
export const cabecalho = (value: string, align: "left" | "right" = "left"): Cell => ({
  value,
  type: String,
  fontWeight: "bold",
  textColor: cores.branco,
  backgroundColor: cores.tinta,
  align,
});
export const texto = (value: string): Cell => (value ? { value, type: String } : null);
export const dinheiro = (value: number, fontWeight?: "bold"): Cell => ({ value, type: Number, format: FORMATO_VALOR, fontWeight });
/** O Excel não guarda fuso. Em UTC, o dia gravado é o mesmo da tela. */
export const dia = (data: string): Cell => ({ value: new Date(`${data}T00:00:00Z`), type: Date, format: "dd/mm/yyyy", align: "left" });

/** Uma aba da planilha. */
export interface AbaExcel {
  sheet: string;
  data: Row[];
  columns: Array<{ width: number }>;
  stickyRowsCount?: number;
  orientation?: "landscape";
}

export function gravarExcel(abas: AbaExcel[]): Promise<Blob> {
  // Com a fonte definida, os títulos em negrito ficam com a mesma letra do resto.
  return writeExcelFile(abas, { fontFamily: "Arial", fontSize: 10 }).toBlob();
}

/** Planilha com as abas "Resumo" e "Lançamentos". */
export function gerarExcel(relatorio: Relatorio): Promise<Blob> {
  const anual = relatorio.meses.length > 0;

  const abas = [
    { sheet: "Resumo", data: abaResumo(relatorio), columns: [{ width: 28 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }], orientation: "landscape" as const },
    {
      sheet: "Lançamentos",
      data: abaLancamentos(relatorio, anual),
      columns: [...(anual ? [{ width: 20 }] : []), { width: 12 }, { width: 38 }, { width: 14 }, { width: 24 }, { width: 18 }, { width: 14 }],
      stickyRowsCount: 1,
      orientation: "landscape" as const,
    },
  ];
  return gravarExcel(abas);
}

function abaResumo({ titulo: periodo, totais, meses, categorias }: Relatorio): Row[] {
  const valores = (t: TotaisRelatorio, peso?: "bold") => [t.receitas, t.despesas, t.investimentos, t.saldo].map((valor) => dinheiro(valor, peso));

  return [
    [titulo(`Octapod · ${periodo}`)],
    [texto(NOTA_DO_RELATORIO)],
    [],
    [cabecalho("Período"), ...["Receitas", "Despesas", "Investimentos", "Saldo"].map((nome) => cabecalho(nome, "right"))],
    ...meses.map((mes): Row => [texto(mes.nome), ...valores(mes)]),
    [{ value: meses.length > 0 ? `Total de ${periodo}` : periodo, type: String, fontWeight: "bold" }, ...valores(totais, "bold")],
    ...(categorias.length > 0
      ? [
          [],
          [cabecalho("Despesas por categoria"), cabecalho("Valor", "right")],
          ...categorias.map((categoria): Row => [texto(categoria.nome || "Sem categoria"), dinheiro(categoria.valor)]),
        ]
      : []),
  ];
}

function abaLancamentos({ linhas }: Relatorio, anual: boolean): Row[] {
  return [
    [
      ...(anual ? [cabecalho("Conta no mês")] : []),
      ...["Data", "Descrição", "Tipo", "Categoria", "Cartão"].map((nome) => cabecalho(nome)),
      cabecalho("Valor", "right"),
    ],
    ...linhas.map((linha): Row => [
      ...(anual ? [texto(`${linha.mes.slice(5)}/${linha.mes.slice(0, 4)}`)] : []),
      dia(linha.data),
      texto(linha.descricao),
      texto(linha.tipo),
      texto(linha.categoria),
      texto(linha.cartao),
      dinheiro(linha.valor),
    ]),
  ];
}
