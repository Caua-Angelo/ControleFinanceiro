import { comSinalDeMenos, valorOculto, type OpcoesOcultar } from "./formatarValor";
import { moedaAtual } from "./moeda";

// Regras pequenas do Resumo (abas, totais e fatura), fora dos componentes para poderem ser testadas sozinhas.

export type IdAbaResumo = "visao-geral" | "transacoes" | "cartoes" | "analise" | "investimentos";

// A antiga aba "evolucao" virou o gráfico expandido da linha dos gastos: o link antigo cai na Visão geral.
export const ABAS_DO_RESUMO: { id: IdAbaResumo; nome: string; curto?: string }[] = [
  { id: "visao-geral", nome: "Visão geral", curto: "Geral" },
  { id: "transacoes", nome: "Transações" },
  { id: "cartoes", nome: "Cartões" },
  { id: "analise", nome: "Análise" },
  { id: "investimentos", nome: "Investimentos", curto: "Invest." },
];

/** Aba do Resumo lida da URL (?aba=); sem valor ou com valor desconhecido, Visão geral. */
export function abaDaUrl(valor: string | null): IdAbaResumo {
  return ABAS_DO_RESUMO.find(({ id }) => id === valor)?.id ?? "visao-geral";
}

export const idDaAba = (id: string) => `aba-${id}`;
export const idDoPainel = (id: string) => `painel-${id}`;

/** Total da fatura sem centavos, para caber no rótulo da aba: "R$ 1.210". */
export function valorSemCentavos(valor: number, { oculto = false, moeda = moedaAtual() }: OpcoesOcultar = {}) {
  if (oculto) return valorOculto(moeda);
  return comSinalDeMenos(valor.toLocaleString("pt-BR", { style: "currency", currency: moeda, maximumFractionDigits: 0, minimumFractionDigits: 0 }));
}
