import type dayjs from "dayjs";

import { Finalidade } from "../Types/Finalidade";
import { ehProvento } from "./proventos";
import { lerData, type TransacaoComCartao } from "./mesesLancamento";

export interface Simulacao {
  /** Quanto já está investido, em reais. */
  carteira: number;
  anos: number;
  /** Rendimento em dividendos por ano, em %. */
  dividendos: number;
  /** Quanto o valor dos ativos muda por ano, em %. Pode ser negativo. */
  variacao: number;
  reinvestir: boolean;
}

/** Taxa de um ano, em %, no fator de um mês. */
const fatorDoMes = (aoAno: number) => (1 + aoAno / 100) ** (1 / 12);

/** Valor da carteira depois de `mes` meses. O aporte entra no fim de cada mês. Aceita mês quebrado, para a curva ser contínua. */
export function carteiraEm({ carteira, dividendos, variacao, reinvestir }: Simulacao, aporte: number, mes: number): number {
  const fator = fatorDoMes(variacao) * (reinvestir ? fatorDoMes(dividendos) : 1);
  const crescimento = fator ** mes;
  const aportes = Math.abs(fator - 1) < 1e-9 ? mes : (crescimento - 1) / (fator - 1);
  return carteira * crescimento + aporte * aportes;
}

/** Dividendos pagos num mês: a taxa do ano dividida por 12. */
export const dividendosEm = (simulacao: Simulacao, aporte: number, mes: number) => (carteiraEm(simulacao, aporte, mes) * simulacao.dividendos) / 100 / 12;

/** Investimentos até hoje menos as vendas. A reserva de emergência fica fora: não é dinheiro posto para render dividendos. */
export function totalInvestido(transacoes: TransacaoComCartao[], hoje: dayjs.Dayjs): number {
  const centavos = transacoes.reduce((soma, t) => {
    const data = lerData(t.data);
    if (!data || data.isAfter(hoje, "day")) return soma;
    const valor = Math.round(t.valor * 100);
    if (t.finalidadeCategoria === Finalidade.Investimento) return t.categoriaDescricao === "Reserva de emergência" ? soma : soma + valor;
    return t.finalidadeCategoria === Finalidade.Receita && t.categoriaDescricao === "Vendas" ? soma - valor : soma;
  }, 0);
  return Math.max(0, centavos) / 100;
}

const TAXA_DE_EXEMPLO = 12;
/** Acima disso, falta algum investimento nas transações, e a taxa sairia absurda. */
const MAIOR_TAXA = 30;

/** Proventos dos últimos 12 meses sobre a média investida neles, em % ao ano. Sem histórico que sirva, uma taxa de exemplo. */
export function taxaDeProventos(transacoes: TransacaoComCartao[], hoje: dayjs.Dayjs): { taxa: number; daConta: boolean } {
  const inicio = hoje.subtract(12, "month");
  const recebido = transacoes.reduce((soma, t) => {
    const data = lerData(t.data);
    return data && ehProvento(t) && data.isAfter(inicio, "day") && !data.isAfter(hoje, "day") ? soma + t.valor : soma;
  }, 0);
  const media = Array.from({ length: 12 }, (_, i) => totalInvestido(transacoes, hoje.subtract(i, "month"))).reduce((soma, valor) => soma + valor, 0) / 12;
  const taxa = media > 0 ? Math.round((recebido / media) * 1000) / 10 : 0;
  return taxa > 0 && taxa <= MAIOR_TAXA ? { taxa, daConta: true } : { taxa: TAXA_DE_EXEMPLO, daConta: false };
}

const PASSOS = [3, 6, 12, 24, 36, 48, 60, 96, 120];
const MARCAS = 5;

/** Meses que recebem nome embaixo do gráfico: no máximo cinco, em intervalos iguais. */
export function marcasDoTempo(meses: number): number[] {
  const passo = PASSOS.find((p) => meses / p <= MARCAS) ?? PASSOS[PASSOS.length - 1];
  return Array.from({ length: Math.floor(meses / passo) }, (_, i) => (i + 1) * passo);
}

/** Meses que ganham coluna: no máximo cinco, em intervalos iguais, terminando no último. */
export function colunasDoTempo(meses: number): number[] {
  const passo = PASSOS.find((p) => Math.ceil(meses / p) <= MARCAS) ?? PASSOS[PASSOS.length - 1];
  return Array.from({ length: Math.ceil(meses / passo) }, (_, i) => meses - i * passo).reverse();
}

const contar = (quantos: number, um: string, varios: string) => `${quantos} ${quantos === 1 ? um : varios}`;

/** "3 anos e 2 meses" */
export function duracao(meses: number): string {
  const anos = Math.floor(meses / 12);
  const resto = meses % 12;
  return [anos > 0 && contar(anos, "ano", "anos"), resto > 0 && contar(resto, "mês", "meses")].filter(Boolean).join(" e ") || "Hoje";
}
