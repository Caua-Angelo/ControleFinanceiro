import type { CartaoResponse } from "../Services/CartaoService";
import type { Orcamento } from "../Services/OrcamentoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import { cartaoIdDaTransacao, lerData, mesCompetenciaTransacao, type TransacaoComCartao } from "./mesesLancamento";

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
}

/**
 * Despesas do mês ("YYYY-MM") ou de "todos". Compra no cartão conta no mês da fatura e parcela no mês em que vence, paga ou não.
 * O total de Despesas e o orçamento usam esta mesma lista, para nunca discordarem.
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
      valor: Number(t.valor) || 0,
      descricao: t.descricao,
      data: dia(t.data),
      cartao: nomeDoCartao(cartaoIdDaTransacao(t)),
      parcela: null,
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

export interface LinhaOrcamento {
  categoriaId: number;
  descricao: string;
  gasto: number;
  limite: number;
  /** Quanto do limite foi gasto, em % inteiro. */
  percentual: number;
  situacao: "folga" | "atencao" | "passou";
}

/** Categorias de despesa com limite, da mais perto de estourar para a mais folgada. */
export function linhasDoOrcamento(limites: Orcamento[], categorias: CategoriaResponse[], despesas: Array<Pick<Despesa, "categoriaId" | "valor">>): LinhaOrcamento[] {
  return limites
    .flatMap(({ categoriaId, valor: limite }) => {
      const categoria = categorias.find((c) => c.id === categoriaId && c.finalidade === Finalidade.Despesa);
      if (!categoria) return [];
      // Somar em centavos evita que 0,1 + 0,2 passe de um limite de 0,30.
      const centavos = despesas.filter((d) => d.categoriaId === categoriaId).reduce((soma, d) => soma + Math.round(d.valor * 100), 0);
      const gasto = centavos / 100;
      const situacao: LinhaOrcamento["situacao"] = gasto > limite ? "passou" : gasto > limite * 0.8 ? "atencao" : "folga";
      return [{ categoriaId, descricao: categoria.descricao, gasto, limite, percentual: Math.round((gasto / limite) * 100), situacao }];
    })
    .sort((a, b) => b.gasto / b.limite - a.gasto / a.limite || a.descricao.localeCompare(b.descricao, "pt-BR"));
}

/** Lê "1.800,50", "1800,50", "1800.50" e "1.800"; `null` quando não é um valor maior que zero. */
export function lerLimite(texto: string): number | null {
  const limpo = texto.trim();
  const comMilhar = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(limpo);
  const numero = Number((comMilhar ? limpo.replaceAll(".", "") : limpo).replace(",", "."));
  return limpo !== "" && Number.isFinite(numero) && numero > 0 ? numero : null;
}
