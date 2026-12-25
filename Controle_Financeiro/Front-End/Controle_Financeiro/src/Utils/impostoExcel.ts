import type { Row } from "write-excel-file/universal-single-thread";

import { cabecalho, dia, dinheiro, gravarExcel, texto, titulo } from "./exportarExcel";
import { avisoDaCompra, avisosDoImposto, gastosMarcados, type ResumoImposto } from "./impostoDeRenda";

/** Planilha com o resumo do ano, os proventos, as vendas e os gastos marcados. */
export function gerarImpostoExcel(resumo: ResumoImposto, desmarcados: ReadonlySet<string>): Promise<Blob> {
  const avisos = avisosDoImposto(resumo);
  const { marcados, saude, educacao, total } = gastosMarcados(resumo.gastos, desmarcados);
  const linha = (nome: string, valor: number, nota = ""): Row => [texto(nome), dinheiro(valor), texto(nota)];

  return gravarExcel([
    {
      sheet: "Resumo",
      columns: [{ width: 30 }, { width: 16 }, { width: 80 }],
      orientation: "landscape",
      data: [
        [titulo(`Octapod · Imposto de renda ${resumo.ano}`)],
        [texto(avisos.geral)],
        [texto(avisos.limites)],
        [],
        [cabecalho("Item"), cabecalho("Valor", "right"), cabecalho("Observação")],
        linha("Proventos", resumo.proventos.total, avisos.proventos),
        linha("Vendas", resumo.vendas.total, `Valor vendido, não o lucro. ${resumo.vendas.acimaDoLimite ? avisos.vendasNoAno : avisos.vendas}`),
        linha("Saúde", saude, avisos.gastos),
        linha("Educação", educacao, educacao > resumo.limites.educacao ? avisos.educacaoAcima : `Desconto ${avisos.educacao}.`),
        linha("Total dedutível", total),
        ...resumo.outros.map(({ nome, valor }) => linha(nome, valor, nome === "Salário" ? avisos.salario : "")),
      ],
    },
    {
      sheet: "Proventos",
      columns: [{ width: 38 }, { width: 14 }, { width: 16 }],
      stickyRowsCount: 1,
      data: [
        [cabecalho("Ativo"), cabecalho("Pagamentos", "right"), cabecalho("Valor", "right")],
        ...resumo.proventos.ativos.map((ativo): Row => [texto(ativo.nome), { value: ativo.pagamentos, type: Number }, dinheiro(ativo.valor)]),
      ],
    },
    {
      sheet: "Vendas",
      columns: [{ width: 14 }, { width: 14 }, { width: 38 }, { width: 16 }],
      stickyRowsCount: 1,
      data: [
        [cabecalho("Mês"), cabecalho("Data"), cabecalho("Descrição"), cabecalho("Valor", "right")],
        ...resumo.vendas.meses.flatMap((mes) => [
          ...mes.itens.map((item): Row => [texto(mes.nome), dia(item.data), texto(item.descricao), dinheiro(item.valor)]),
          [texto(`Total de ${mes.nome}`), null, texto(mes.acimaDoLimite ? avisos.vendasNoMes : ""), dinheiro(mes.total, "bold")],
        ]),
      ],
    },
    {
      sheet: "Despesas dedutíveis",
      columns: [{ width: 12 }, { width: 12 }, { width: 38 }, { width: 18 }, { width: 16 }, { width: 54 }],
      stickyRowsCount: 1,
      orientation: "landscape",
      data: [
        [...["Grupo", "Data", "Descrição", "Cartão"].map((nome) => cabecalho(nome)), cabecalho("Valor", "right"), cabecalho("Aviso")],
        ...marcados.map((gasto): Row => [
          texto(gasto.grupo),
          dia(gasto.data),
          texto(gasto.descricao),
          texto(gasto.cartao),
          dinheiro(gasto.valor),
          texto(avisoDaCompra(gasto) ?? ""),
        ]),
      ],
    },
  ]);
}
