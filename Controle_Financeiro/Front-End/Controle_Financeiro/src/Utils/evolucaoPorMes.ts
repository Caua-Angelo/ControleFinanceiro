import dayjs from "dayjs";

import { Finalidade } from "../Types/Finalidade";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import type { CartaoResponse } from "../Services/CartaoService";
import { partesDaBarra } from "./barraReceita";
import { mesCompetenciaTransacao, type TransacaoComCartao } from "./mesesLancamento";
import { valorDaDespesa, valorNosTotais } from "./valorNosTotais";

export interface DadosEvolucaoDoMes {
  /** Rótulo curto do eixo ("MM/YY"). */
  mes: string;
  /** Chave do mês ("YYYY-MM"). */
  chave: string;
  receita: number;
  despesa: number;
  investimento: number;
  gasto: number;
  sobra: number;
  percentualGasto: number | null;
}

interface Entrada {
  transacoes: TransacaoComCartao[];
  compras: CompraParceladaResponse[];
  cartoes: Pick<CartaoResponse, "id" | "diaFechamento">[];
  /** Filtro de tipo da barra do Resumo (1 receita, 2 despesa, 3 investimento) ou "todos". */
  tipo: number | "todos";
  /** Primeiro mês ("YYYY-MM"). */
  de: string;
  /** Último mês ("YYYY-MM"), inclusive. */
  ate: string;
}

/**
 * Receita, despesa e investimento de cada mês de `de` até `ate`: compra no cartão entra no mês da fatura,
 * parcela no mês do vencimento e lançamento com categoria de investimento conta como investimento.
 */
export function evolucaoPorMes({ transacoes, compras, cartoes, tipo, de, ate }: Entrada): DadosEvolucaoDoMes[] {
  const inicio = dayjs(`${de}-01`);
  const fim = dayjs(`${ate}-01`);
  if (!inicio.isValid() || !fim.isValid() || fim.isBefore(inicio, "month")) return [];

  const mapa = new Map<string, { receita: number; despesa: number; investimento: number }>();
  const garantirMes = (data: dayjs.Dayjs) => {
    const chave = data.format("YYYY-MM");
    if (!mapa.has(chave)) mapa.set(chave, { receita: 0, despesa: 0, investimento: 0 });
    return mapa.get(chave)!;
  };
  const foraDoPeriodo = (data: dayjs.Dayjs) => data.isBefore(inicio, "month") || data.isAfter(fim, "month");

  transacoes.forEach((transacao) => {
    if (tipo !== "todos" && transacao.tipo !== Number(tipo)) return;
    const competencia = mesCompetenciaTransacao(transacao, cartoes);
    if (!competencia || foraDoPeriodo(competencia)) return;

    const item = garantirMes(competencia);
    const parte = valorNosTotais(transacao);
    item.receita += parte.receita;
    item.investimento += parte.investimento;
    if (transacao.finalidadeCategoria !== Finalidade.Investimento && transacao.tipo === 2) item.despesa += valorDaDespesa(transacao);
  });

  // Parcela é despesa: fica fora quando o filtro é de receitas ou de investimentos.
  const comprasDoTipo = tipo === "todos" || Number(tipo) === 2 ? compras : [];
  comprasDoTipo.forEach((compra) => {
    (compra.parcelas ?? []).forEach((parcela) => {
      if (!parcela.dataVencimento) return;
      const vencimento = dayjs(parcela.dataVencimento);
      if (!vencimento.isValid() || foraDoPeriodo(vencimento)) return;
      garantirMes(vencimento).despesa += Number(parcela.valor) || 0;
    });
  });

  const quantidade = fim.diff(inicio, "month") + 1;
  return Array.from({ length: quantidade }, (_, indice) => {
    const data = inicio.add(indice, "month");
    const somados = mapa.get(data.format("YYYY-MM")) ?? { receita: 0, despesa: 0, investimento: 0 };
    // Mês em que as devoluções passam dos gastos desenha zero, como o total do Resumo.
    const valores = { ...somados, despesa: Math.max(0, somados.despesa) };
    return { mes: data.format("MM/YY"), chave: data.format("YYYY-MM"), ...valores, ...partesDaBarra(valores.receita, valores.despesa) };
  });
}
