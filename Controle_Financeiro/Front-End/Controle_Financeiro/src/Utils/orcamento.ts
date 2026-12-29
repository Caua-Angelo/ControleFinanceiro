import type { CartaoResponse } from "../Services/CartaoService";
import type { Orcamento } from "../Services/OrcamentoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import type { TotaisDoMes } from "./historicoTotais";
import { cartaoIdDaTransacao, lerData, mesCompetenciaTransacao, type TransacaoComCartao } from "./mesesLancamento";
import { lerValor } from "./lerValor";
import { valorDaDespesa } from "./valorNosTotais";

export interface Despesa {
  /** Única entre transações e parcelas. */
  chave: string;
  categoriaId: number;
  valor: number;
  descricao: string;
  /** Dia do gasto ou, na parcela, do vencimento ("YYYY-MM-DD"). */
  data: string | null;
  /** Nome do cartão, quando foi no cartão. */
  cartao: string | null;
  parcela: { numero: number; quantidade: number } | null;
  /** Dinheiro que voltou (estorno ou reembolso): o valor vem negativo e abate os gastos. */
  devolucao?: boolean;
}

/**
 * Despesas do mês ("YYYY-MM") ou de "todos". Compra no cartão conta no mês da fatura e parcela no mês em que vence, paga ou não.
 * O total de Despesas e o orçamento usam esta mesma lista, para nunca discordarem. A devolução entra com o valor
 * negativo, pelas mesmas regras de mês e de fatura, e só abate os gastos.
 */
export function despesasDoPeriodo(
  transacoes: TransacaoComCartao[],
  compras: CompraParceladaResponse[],
  cartoes: CartaoResponse[],
  mes: string,
): Despesa[] {
  const noPeriodo = (data: ReturnType<typeof lerData>) => data !== null && (mes === "todos" || data.format("YYYY-MM") === mes);

  const dia = (valor: string) => lerData(valor)?.format("YYYY-MM-DD") ?? null;
  const nomeDoCartao = (id: number | null) => cartoes.find((cartao) => cartao.id === id)?.nome ?? null;

  const comuns = transacoes
    // Despesa antiga com categoria de investimento conta como investimento.
    .filter((t) => t.tipo === TipoTransacao.Despesa && t.finalidadeCategoria !== Finalidade.Investimento)
    .filter((t) => noPeriodo(mesCompetenciaTransacao(t, cartoes)))
    .map((t) => ({
      chave: `t-${t.id}`,
      categoriaId: t.categoriaId,
      valor: valorDaDespesa(t),
      descricao: t.descricao,
      data: dia(t.data),
      cartao: nomeDoCartao(cartaoIdDaTransacao(t)),
      parcela: null,
      ...(t.devolucao && { devolucao: true }),
    }));

  const parcelas = compras.flatMap((compra) =>
    (compra.parcelas ?? [])
      .filter((parcela) => noPeriodo(lerData(parcela.dataVencimento)))
      .map((parcela) => ({
        chave: `p-${parcela.id}`,
        categoriaId: compra.categoriaId,
        valor: Number(parcela.valor) || 0,
        descricao: compra.descricao,
        data: dia(parcela.dataVencimento),
        cartao: nomeDoCartao(compra.cartaoId),
        parcela: { numero: parcela.numero, quantidade: compra.quantidadeParcelas },
      })),
  );

  return [...comuns, ...parcelas];
}

/** Receita usada para transformar os limites em % em reais. */
export interface ReceitaDosLimites {
  /** Mês de onde ela vem ("YYYY-MM"). */
  mes: string;
  valor: number;
  /** Verdadeiro quando a do mês anterior foi usada, por ser maior. */
  doMesAnterior: boolean;
}

/**
 * A receita do próprio mês. Só no mês atual, a maior entre ele e o anterior: antes do salário, uma % da receita do mês
 * daria um limite quase zerado.
 */
export function receitaDosLimites(anterior: TotaisDoMes, doMes: TotaisDoMes, mesAtual: string): ReceitaDosLimites {
  const doMesAnterior = doMes.chave === mesAtual && anterior.receitas > doMes.receitas;
  const usada = doMesAnterior ? anterior : doMes;
  return { mes: usada.chave, valor: usada.receitas, doMesAnterior };
}

/** O limite em reais; `null` quando é em % e não há receita para calcular. */
export function limiteEmReais({ valor, percentual }: Pick<Orcamento, "valor" | "percentual">, receita: number): number | null {
  if (percentual == null) return valor;
  return receita > 0 ? Math.round(receita * percentual) / 100 : null;
}

export type SituacaoDoLimite = "folga" | "atencao" | "passou";

const situacaoDoLimite = (gasto: number, limite: number): SituacaoDoLimite =>
  gasto > limite ? "passou" : gasto > limite * 0.8 ? "atencao" : "folga";

/**
 * Soma das despesas, já com as devoluções descontadas. Nunca fica abaixo de zero: um mês só com devoluções mostra
 * R$ 0,00. Somar em centavos evita que 0,1 + 0,2 passe de um limite de 0,30.
 */
export const somarGastos = (despesas: Array<Pick<Despesa, "valor">>) =>
  Math.max(0, despesas.reduce((soma, d) => soma + Math.round(d.valor * 100), 0)) / 100;

export interface LimiteDoTotal {
  /** A % definida; nula quando o limite é em reais. */
  percentual: number | null;
  /** Nulo quando é em % e não há receita. */
  limite: number | null;
  gasto: number;
  situacao: SituacaoDoLimite;
  receita: ReceitaDosLimites;
}

/** Limite do total de gastos do mês; `null` quando a conta não definiu um. */
export function limiteDoTotal(limites: Orcamento[], despesas: Array<Pick<Despesa, "valor">>, receita: ReceitaDosLimites): LimiteDoTotal | null {
  const total = limites.find((limite) => limite.categoriaId === null);
  if (!total) return null;
  const limite = limiteEmReais(total, receita.valor);
  const gasto = somarGastos(despesas);
  return { percentual: total.percentual, limite, gasto, situacao: limite === null ? "folga" : situacaoDoLimite(gasto, limite), receita };
}

export interface LinhaOrcamento {
  categoriaId: number;
  descricao: string;
  gasto: number;
  /** Em reais; nulo quando é em % e não há receita. */
  limite: number | null;
  /** A % da receita definida; nula quando o limite é em reais. */
  percentualDaReceita: number | null;
  /** Quanto do limite foi gasto, em % inteiro. */
  percentual: number;
  situacao: SituacaoDoLimite;
}

/** Categorias de despesa com limite, da mais perto de estourar para a mais folgada; por último, as sem receita para calcular. */
export function linhasDoOrcamento(
  limites: Orcamento[],
  categorias: CategoriaResponse[],
  despesas: Array<Pick<Despesa, "categoriaId" | "valor">>,
  receita: number,
): LinhaOrcamento[] {
  const uso = ({ gasto, limite }: LinhaOrcamento) => (limite === null ? -1 : gasto / limite);

  return limites
    .flatMap((definido): LinhaOrcamento[] => {
      const categoria = categorias.find((c) => c.id === definido.categoriaId && c.finalidade === Finalidade.Despesa);
      if (!categoria) return [];
      const gasto = somarGastos(despesas.filter((d) => d.categoriaId === categoria.id));
      const limite = limiteEmReais(definido, receita);
      return [
        {
          categoriaId: categoria.id,
          descricao: categoria.descricao,
          gasto,
          limite,
          percentualDaReceita: definido.percentual ?? null,
          percentual: limite === null ? 0 : Math.round((gasto / limite) * 100),
          situacao: limite === null ? "folga" : situacaoDoLimite(gasto, limite),
        },
      ];
    })
    .sort((a, b) => uso(b) - uso(a) || a.descricao.localeCompare(b.descricao, "pt-BR"));
}

/** Lê "10", "12,5" e "12,5%"; `null` quando não é uma % maior que zero e até 100. */
export function lerPercentual(texto: string): number | null {
  const lido = lerValor(texto.replace(/%\s*$/, ""));
  if (lido === null) return null;
  const numero = Math.round(lido * 100) / 100;
  return numero > 0 && numero <= 100 ? numero : null;
}

/** A % que a pessoa definiu, com até duas casas: "12,5%". */
export const escreverPercentual = (percentual: number) => `${percentual.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
