import type { CartaoResponse } from "../Services/CartaoService";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { TipoTransacao } from "../Types/TipoTransacao";
import { cartaoIdDaTransacao, lerData, mesCompetenciaTransacao, type TransacaoComCartao } from "./mesesLancamento";

export interface CompraDaFatura {
  id: number;
  valor: number;
  /** Mês da fatura, "YYYY-MM". */
  mes: string;
  dataCompra: string;
  descricaoCompra: string;
  origem: "parcela" | "avista";
  /** Só a parcela tem marca de paga; a compra à vista fica sempre `false`. */
  paga: boolean;
  cartaoId: number;
}

export interface FaturaPorCartao {
  cartaoId: number;
  cartaoNome: string;
  total: number;
  quantidade: number;
  compras: CompraDaFatura[];
}

/**
 * Tudo o que entra nas faturas dos cartões cadastrados, de todos os meses. Compra no cartão conta no mês da fatura
 * e parcela no mês em que vence, paga ou não. O total, o gráfico e a aba usam esta mesma lista, para nunca discordarem.
 */
export function comprasDasFaturas(
  transacoes: TransacaoComCartao[],
  compras: CompraParceladaResponse[],
  cartoes: CartaoResponse[],
): CompraDaFatura[] {
  const cadastrados = new Set(cartoes.map((cartao) => cartao.id));

  const parcelas = compras
    .filter((compra) => cadastrados.has(compra.cartaoId))
    .flatMap((compra) =>
      (compra.parcelas ?? []).flatMap((parcela): CompraDaFatura[] => {
        const vencimento = lerData(parcela.dataVencimento);
        if (!vencimento) return [];
        return [
          {
            id: parcela.id,
            valor: Number(parcela.valor) || 0,
            mes: vencimento.format("YYYY-MM"),
            dataCompra: compra.dataCompra,
            descricaoCompra: compra.descricao,
            origem: "parcela",
            paga: parcela.paga,
            cartaoId: compra.cartaoId,
          },
        ];
      }),
    );

  const aVista = transacoes.flatMap((transacao): CompraDaFatura[] => {
    const cartaoId = cartaoIdDaTransacao(transacao);
    const mes = mesCompetenciaTransacao(transacao, cartoes);
    if (transacao.tipo !== TipoTransacao.Despesa || cartaoId === null || !cadastrados.has(cartaoId) || !mes) return [];
    return [
      {
        id: transacao.id,
        valor: Number(transacao.valor) || 0,
        mes: mes.format("YYYY-MM"),
        dataCompra: transacao.data,
        descricaoCompra: transacao.descricao,
        origem: "avista",
        paga: false,
        cartaoId,
      },
    ];
  });

  return [...parcelas, ...aVista];
}

export function somarCompras(compras: CompraDaFatura[]): number {
  return compras.reduce((soma, compra) => soma + compra.valor, 0);
}

/** Fatura do mês de cada cartão; cartão sem compra no mês fica de fora. */
export function faturasDoMes(compras: CompraDaFatura[], cartoes: CartaoResponse[], mes: string): FaturaPorCartao[] {
  return cartoes
    .map((cartao) => {
      const doCartao = compras.filter((compra) => compra.mes === mes && compra.cartaoId === cartao.id);
      return { cartaoId: cartao.id, cartaoNome: cartao.nome, total: somarCompras(doCartao), quantidade: doCartao.length, compras: doCartao };
    })
    .filter((fatura) => fatura.quantidade > 0);
}
