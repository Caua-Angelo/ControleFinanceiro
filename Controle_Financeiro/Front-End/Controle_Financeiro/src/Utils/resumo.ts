import { VALOR_OCULTO, type OpcoesOcultar } from "./formatarValor";

// Regras pequenas do Resumo (abas, totais e fatura), fora dos componentes para poderem ser testadas sozinhas.

export type IdAbaResumo = "visao-geral" | "transacoes" | "cartoes";

// A antiga aba "evolucao" virou o gráfico expandido do mini card: o link antigo cai na Visão geral.
const ABAS_VALIDAS: IdAbaResumo[] = ["visao-geral", "transacoes", "cartoes"];

/** Aba do Resumo lida da URL (?aba=); sem valor ou com valor desconhecido, Visão geral. */
export function abaDaUrl(valor: string | null): IdAbaResumo {
  return ABAS_VALIDAS.includes(valor as IdAbaResumo) ? (valor as IdAbaResumo) : "visao-geral";
}

export const idDaAba = (id: string) => `aba-${id}`;
export const idDoPainel = (id: string) => `painel-${id}`;

/** Total da fatura sem centavos, para caber no rótulo da aba: "R$ 1.210". */
export function valorSemCentavos(valor: number, { oculto = false }: OpcoesOcultar = {}) {
  if (oculto) return VALOR_OCULTO;
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0, minimumFractionDigits: 0 });
}

/** Quanto da receita foi gasto com despesas, em % inteiro; null sem receita. */
export function percentualDaReceita(receitas: number, despesas: number): number | null {
  return receitas > 0 ? Math.round((despesas / receitas) * 100) : null;
}

/** Nomes das compras da fatura, sem repetir, para caber numa linha. */
export function nomesDasCompras(faturas: Array<{ compras: Array<{ descricaoCompra: string }> }>, maximo = 3) {
  const nomes = [...new Set(faturas.flatMap((f) => f.compras.map((c) => c.descricaoCompra)))];
  const visiveis = nomes.slice(0, maximo).join(" · ");
  return nomes.length > maximo ? `${visiveis} · +${nomes.length - maximo}` : visiveis;
}
