import dayjs from "dayjs";

import type { CartaoResponse } from "../Services/CartaoService";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import { totaisDoMes, type TotaisDoMes } from "./historicoTotais";
import { lerData, mesCompetenciaTransacao, type TransacaoComCartao } from "./mesesLancamento";
import { despesasDoPeriodo, type Despesa } from "./orcamento";
import { mesesDoPeriodo, type PeriodoEvolucao } from "./periodoEvolucao";

export interface Medias {
  receitas: number;
  despesas: number;
  investimentos: number;
  saldo: number;
}

export interface CategoriaNaAnalise {
  categoriaId: number;
  total: number;
  media: number;
  /** Parte do total, em %. */
  percentual: number;
}

export interface MudancaDaCategoria {
  categoriaId: number;
  /** Gasto no último mês do período. */
  ultimo: number;
  /** Média dos outros meses do período. */
  media: number;
  diferenca: number;
}

export interface GastoRepetido {
  descricao: string;
  meses: number;
  /** Média nos meses em que apareceu. */
  media: number;
}

export interface GrupoSomado {
  nome: string;
  total: number;
  percentual: number;
}

export interface Analise {
  /** Um item por mês, do mais antigo ao mais novo. */
  meses: TotaisDoMes[];
  medias: Medias;
  despesas: Despesa[];
  categorias: CategoriaNaAnalise[];
  mudancas: MudancaDaCategoria[];
  repetidos: GastoRepetido[];
  formasDePagar: GrupoSomado[];
  investimentosPorCategoria: GrupoSomado[];
  ativos: GrupoSomado[];
}

const reais = (centavos: number) => Math.round(centavos) / 100;
const centavos = (valor: number) => Math.round(valor * 100);
const semAcento = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

function medias(meses: TotaisDoMes[]): Medias {
  const media = (campo: keyof Medias) => reais(meses.reduce((soma, mes) => soma + centavos(mes[campo]), 0) / meses.length);
  return { receitas: media("receitas"), despesas: media("despesas"), investimentos: media("investimentos"), saldo: media("saldo") };
}

/** Soma por nome, sem diferenciar maiúsculas e acentos, da maior para a menor. */
function somarPorNome(itens: Array<{ nome: string; valor: number }>): GrupoSomado[] {
  const grupos = new Map<string, { nome: string; soma: number }>();
  for (const { nome, valor } of itens) {
    const grupo = grupos.get(semAcento(nome)) ?? { nome: nome.trim(), soma: 0 };
    grupo.soma += centavos(valor);
    grupos.set(semAcento(nome), grupo);
  }
  // Grupo que as devoluções (ou as vendas) deixaram em zero ou menos sai, e a % é só entre os que ficam.
  const positivos = [...grupos.values()].filter((grupo) => grupo.soma > 0);
  const total = positivos.reduce((soma, grupo) => soma + grupo.soma, 0);
  return positivos
    .map((grupo) => ({ nome: grupo.nome, total: reais(grupo.soma), percentual: (grupo.soma / total) * 100 }))
    .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, "pt-BR"));
}

function somarPorCategoria(despesas: Despesa[]) {
  const somas = new Map<number, number>();
  for (const { categoriaId, valor } of despesas) somas.set(categoriaId, (somas.get(categoriaId) ?? 0) + centavos(valor));
  return somas;
}

/**
 * Hábitos dos meses do período, até o mês de `hoje`. Meses antes do primeiro lançamento não contam. Nulo quando não
 * sobra nenhum mês.
 */
export function analisar(
  transacoes: TransacaoComCartao[],
  compras: CompraParceladaResponse[],
  cartoes: CartaoResponse[],
  periodo: PeriodoEvolucao,
  hoje: dayjs.Dayjs,
): Analise | null {
  const primeiroMes = primeiroMesDaConta(transacoes, compras, cartoes);
  if (primeiroMes === null) return null;
  const mesAtual = hoje.format("YYYY-MM");
  const doPeriodo = mesesDoPeriodo(periodo).filter((chave) => chave >= primeiroMes && chave <= mesAtual);
  if (doPeriodo.length === 0) return null;
  const meses = doPeriodo.map((chave) => totaisDoMes(transacoes, compras, cartoes, "todos", chave));

  const despesasPorMes = doPeriodo.map((chave) => despesasDoPeriodo(transacoes, compras, cartoes, chave));
  const despesas = despesasPorMes.flat();
  // Categoria que ficou em zero ou menos com as devoluções sai da lista, e a % é só entre as que ficam.
  const comGasto = [...somarPorCategoria(despesas)].filter(([, soma]) => soma > 0);
  const totalDespesas = comGasto.reduce((soma, [, valor]) => soma + valor, 0);

  const categorias = comGasto
    .map(([categoriaId, soma]) => ({ categoriaId, total: reais(soma), media: reais(soma / meses.length), percentual: (soma / totalDespesas) * 100 }))
    .sort((a, b) => b.total - a.total || a.categoriaId - b.categoriaId);

  const noUltimo = somarPorCategoria(despesasPorMes[despesasPorMes.length - 1]);
  const antes = somarPorCategoria(despesasPorMes.slice(0, -1).flat());
  const mudancas =
    meses.length < 2
      ? []
      : categorias
          .map(({ categoriaId }) => {
            const ultimo = noUltimo.get(categoriaId) ?? 0;
            const media = (antes.get(categoriaId) ?? 0) / (meses.length - 1);
            return { categoriaId, ultimo: reais(ultimo), media: reais(media), diferenca: reais(ultimo - media) };
          })
          .filter((mudanca) => mudanca.diferenca !== 0)
          .sort((a, b) => Math.abs(b.diferenca) - Math.abs(a.diferenca));

  // Investimento previsto para depois de hoje ainda não foi feito. A venda calculada tira o custo do ativo e da categoria em que ele foi comprado.
  const investimentos = transacoes.flatMap((t) => {
    const data = lerData(t.data);
    if (!data || data.isAfter(hoje, "day") || !doPeriodo.includes(data.format("YYYY-MM"))) return [];
    if (t.finalidadeCategoria === Finalidade.Investimento) return [{ descricao: t.descricao, categoriaDescricao: t.categoriaDescricao, valor: t.valor }];
    if (t.custoDaVenda != null && t.categoriaDaCompra) return [{ descricao: t.descricao, categoriaDescricao: t.categoriaDaCompra, valor: -t.custoDaVenda }];
    return [];
  });

  return {
    meses,
    medias: medias(meses),
    despesas,
    categorias,
    mudancas,
    repetidos: gastosRepetidos(despesasPorMes),
    formasDePagar: somarPorNome(despesas.map((d) => ({ nome: d.cartao ?? "Sem cartão", valor: d.valor }))),
    investimentosPorCategoria: somarPorNome(investimentos.map((t) => ({ nome: t.categoriaDescricao, valor: t.valor }))),
    ativos: somarPorNome(investimentos.map((t) => ({ nome: t.descricao, valor: t.valor }))),
  };
}

/** Mês ("YYYY-MM") do primeiro lançamento da conta. Nulo quando não há nenhum. */
export function primeiroMesDaConta(transacoes: TransacaoComCartao[], compras: CompraParceladaResponse[], cartoes: CartaoResponse[]): string | null {
  const chaves = transacoes.flatMap((t) => mesCompetenciaTransacao(t, cartoes)?.format("YYYY-MM") ?? []);
  chaves.push(...mesesComDespesa(transacoes, compras, cartoes));
  return chaves.length === 0 ? null : menorChave(chaves);
}

const menorChave = (chaves: string[]) => chaves.reduce((menor, chave) => (chave < menor ? chave : menor));

/** Meses ("YYYY-MM") em que alguma despesa conta: o da fatura, na compra no cartão, e o do vencimento, na parcela. */
function mesesComDespesa(transacoes: TransacaoComCartao[], compras: CompraParceladaResponse[], cartoes: CartaoResponse[]): string[] {
  const comuns = transacoes
    .filter((t) => t.tipo === TipoTransacao.Despesa && t.finalidadeCategoria !== Finalidade.Investimento)
    .map((t) => mesCompetenciaTransacao(t, cartoes));
  const parcelas = compras.flatMap((compra) => (compra.parcelas ?? []).map((parcela) => lerData(parcela.dataVencimento)));
  return [...comuns, ...parcelas].flatMap((data) => data?.format("YYYY-MM") ?? []);
}

/** Mesma descrição em pelo menos 3 meses e em metade do período. Parcela não entra: ela tem data para acabar. Devolução também não: ela não é um gasto. */
function gastosRepetidos(despesasPorMes: Despesa[][]): GastoRepetido[] {
  const minimo = Math.max(3, Math.ceil(despesasPorMes.length / 2));
  const grupos = new Map<string, { descricao: string; meses: Set<number>; soma: number }>();
  despesasPorMes.forEach((despesas, mes) => {
    for (const { descricao, valor, parcela, devolucao } of despesas) {
      if (parcela || devolucao) continue;
      const grupo = grupos.get(semAcento(descricao)) ?? { descricao: descricao.trim(), meses: new Set(), soma: 0 };
      grupo.meses.add(mes);
      grupo.soma += centavos(valor);
      grupos.set(semAcento(descricao), grupo);
    }
  });
  return [...grupos.values()]
    .filter((grupo) => grupo.meses.size >= minimo)
    .map((grupo) => ({ descricao: grupo.descricao, meses: grupo.meses.size, media: reais(grupo.soma / grupo.meses.size) }))
    .sort((a, b) => b.media - a.media);
}
