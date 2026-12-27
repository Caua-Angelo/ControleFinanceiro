import { VALOR_OCULTO, type OpcoesOcultar } from "./formatarValor";

// Regras pequenas do Resumo (abas, totais e fatura), fora dos componentes para poderem ser testadas sozinhas.

export type IdAbaResumo = "visao-geral" | "transacoes" | "cartoes" | "analise" | "investimentos";

// A antiga aba "evolucao" virou o gráfico expandido da linha dos gastos: o link antigo cai na Visão geral.
const ABAS_VALIDAS: IdAbaResumo[] = ["visao-geral", "transacoes", "cartoes", "analise", "investimentos"];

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
