import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import type { CartaoResponse } from "../Services/CartaoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import { cartaoIdDaTransacao, lerData, mesCompetenciaTransacao, type TransacaoComCartao } from "./mesesLancamento";
import { valorDaDespesa, valorNosTotais } from "./valorNosTotais";

export interface LinhaRelatorio {
  /** Identifica o lançamento: "t-1" é uma transação, "p-1", uma parcela, e "c-1", o custo da venda "t-1". */
  chave: string;
  /** Mês em que o lançamento conta ("YYYY-MM"): na compra no cartão, o da fatura. */
  mes: string;
  /** Data da compra ou do vencimento da parcela ("YYYY-MM-DD"). */
  data: string;
  /** Data da compra, também nas parcelas ("YYYY-MM-DD"). */
  dataCompra: string;
  descricao: string;
  tipo: "Receita" | "Despesa" | "Investimento";
  categoria: string;
  cartao: string;
  valor: number;
}

export interface TotaisRelatorio {
  receitas: number;
  despesas: number;
  investimentos: number;
  saldo: number;
}

export interface Relatorio {
  /** "Dezembro de 2026" ou "2026". */
  titulo: string;
  /** Nome do arquivo, sem a extensão. */
  arquivo: string;
  totais: TotaisRelatorio;
  /** Totais de cada mês com lançamento; vazio no relatório de um mês. */
  meses: Array<TotaisRelatorio & { nome: string }>;
  /** Despesas por categoria, da maior para a menor. */
  categorias: Array<{ nome: string; valor: number }>;
  linhas: LinhaRelatorio[];
}

export const NOTA_DO_RELATORIO = "Compras no cartão contam no mês da fatura e parcelas no mês do vencimento.";

export interface DadosDoResumo {
  transacoes: TransacaoComCartao[];
  compras: CompraParceladaResponse[];
  cartoes: CartaoResponse[];
}

/** Meses ("YYYY-MM") e anos ("YYYY") com lançamento, do mais novo para o mais antigo. */
export function periodosDoRelatorio(dados: DadosDoResumo) {
  const meses = [...new Set(linhasDoRelatorio(dados, []).map((linha) => linha.mes))].sort().reverse();
  return { meses, anos: [...new Set(meses.map((mes) => mes.slice(0, 4)))] };
}

/** Nome do período: "2026-12" vira "Dezembro de 2026" e "2026" continua "2026". */
export function nomeDoPeriodo(periodo: string) {
  if (periodo.length === 4) return periodo;
  const nome = dayjs(`${periodo}-01`).locale("pt-br").format("MMMM [de] YYYY");
  return nome.charAt(0).toUpperCase() + nome.slice(1);
}

/** Tudo o que vai para o arquivo de um mês ("YYYY-MM") ou de um ano ("YYYY"), com os mesmos totais do Resumo. */
export function montarRelatorio(dados: DadosDoResumo, categorias: CategoriaResponse[], periodo: string): Relatorio {
  const linhas = linhasDoRelatorio(dados, categorias)
    .filter((linha) => linha.mes.startsWith(periodo))
    .sort((a, b) => a.mes.localeCompare(b.mes) || a.data.localeCompare(b.data) || a.descricao.localeCompare(b.descricao, "pt-BR"));

  const despesas = linhas.filter((linha) => linha.tipo === "Despesa");
  const nomes = [...new Set(despesas.map((linha) => linha.categoria))];
  const meses = periodo.length === 4 ? [...new Set(linhas.map((linha) => linha.mes))] : [];

  return {
    titulo: nomeDoPeriodo(periodo),
    arquivo: `octapod-${periodo}`,
    totais: totaisDe(linhas),
    meses: meses.map((mes) => ({ nome: nomeDoPeriodo(mes), ...totaisDe(linhas.filter((linha) => linha.mes === mes)) })),
    categorias: nomes
      .map((nome) => ({ nome, valor: somar(despesas.filter((linha) => linha.categoria === nome)) }))
      // Categoria que ficou em zero ou menos com as devoluções sai da lista.
      .filter((categoria) => categoria.valor > 0)
      .sort((a, b) => b.valor - a.valor || a.nome.localeCompare(b.nome, "pt-BR")),
    linhas,
  };
}

/** Todos os lançamentos da conta, com o mês em que cada um conta. */
export function linhasDoRelatorio({ transacoes, compras, cartoes }: DadosDoResumo, categorias: CategoriaResponse[]): LinhaRelatorio[] {
  const nomeDoCartao = (id: number | null) => cartoes.find((cartao) => cartao.id === id)?.nome ?? "";

  const comuns = transacoes.flatMap((transacao): LinhaRelatorio[] => {
    const tipo = tipoDaTransacao(transacao);
    const data = lerData(transacao.data);
    // Só a despesa segue a fatura, como nos totais do Resumo.
    const competencia = tipo === "Despesa" ? mesCompetenciaTransacao(transacao, cartoes) : data;
    if (!data || !competencia) return [];
    const linha: LinhaRelatorio = {
      chave: `t-${transacao.id}`,
      mes: competencia.format("YYYY-MM"),
      data: data.format("YYYY-MM-DD"),
      dataCompra: data.format("YYYY-MM-DD"),
      descricao: transacao.descricao,
      tipo,
      categoria: transacao.categoriaDescricao,
      cartao: nomeDoCartao(cartaoIdDaTransacao(transacao)),
      // Devolução: linha negativa em Despesas, que abate o total.
      valor: tipo === "Despesa" ? valorDaDespesa(transacao) : Number(transacao.valor) || 0,
    };
    // Venda com custo calculado: o lucro é receita e o custo volta dos investimentos, como nos totais do Resumo.
    if (tipo !== "Receita" || transacao.custoDaVenda == null) return [linha];
    const parte = valorNosTotais(transacao);
    return [
      { ...linha, descricao: `${transacao.descricao} (${parte.receita < 0 ? "prejuízo" : "lucro"} da venda)`, valor: parte.receita },
      {
        ...linha,
        chave: `c-${transacao.id}`,
        descricao: `${transacao.descricao} (custo da venda)`,
        tipo: "Investimento",
        categoria: transacao.categoriaDaCompra ?? transacao.categoriaDescricao,
        valor: parte.investimento,
      },
    ];
  });

  const parcelas = compras.flatMap((compra) =>
    (compra.parcelas ?? []).flatMap((parcela): LinhaRelatorio[] => {
      const vencimento = lerData(parcela.dataVencimento);
      if (!vencimento) return [];
      return [
        {
          chave: `p-${parcela.id}`,
          mes: vencimento.format("YYYY-MM"),
          data: vencimento.format("YYYY-MM-DD"),
          dataCompra: (lerData(compra.dataCompra) ?? vencimento).format("YYYY-MM-DD"),
          descricao: `${compra.descricao} (${parcela.numero}/${compra.quantidadeParcelas})`,
          tipo: "Despesa",
          categoria: categorias.find((categoria) => categoria.id === compra.categoriaId)?.descricao ?? "",
          cartao: nomeDoCartao(compra.cartaoId),
          valor: Number(parcela.valor) || 0,
        },
      ];
    }),
  );

  return [...comuns, ...parcelas];
}

function tipoDaTransacao({ tipo, finalidadeCategoria }: TransacaoComCartao): LinhaRelatorio["tipo"] {
  // Despesa antiga com categoria de investimento conta como investimento.
  if (finalidadeCategoria === Finalidade.Investimento || tipo === TipoTransacao.Investimento) return "Investimento";
  return tipo === TipoTransacao.Receita ? "Receita" : "Despesa";
}

/** Soma em centavos, para não sobrar fração. */
export function somar(linhas: Array<{ valor: number }>) {
  return linhas.reduce((soma, linha) => soma + Math.round(linha.valor * 100), 0) / 100;
}

function totaisDe(linhas: LinhaRelatorio[]): TotaisRelatorio {
  const doTipo = (tipo: LinhaRelatorio["tipo"]) => somar(linhas.filter((linha) => linha.tipo === tipo));
  const receitas = doTipo("Receita");
  // As devoluções abatem as despesas, mas o total não fica abaixo de zero, como no Resumo.
  const despesas = Math.max(0, doTipo("Despesa"));
  const investimentos = doTipo("Investimento");
  return { receitas, despesas, investimentos, saldo: Math.round((receitas - despesas - investimentos) * 100) / 100 };
}
