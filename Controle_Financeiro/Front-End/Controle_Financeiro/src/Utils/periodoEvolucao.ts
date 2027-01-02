import dayjs from "dayjs";
import "dayjs/locale/pt-br";

export interface PeriodoEvolucao {
  /** Primeiro mês ("YYYY-MM"). */
  de: string;
  /** Último mês ("YYYY-MM"), inclusive. */
  ate: string;
}

/** Botão que troca o período de uma vez. */
export interface Atalho {
  nome: string;
  periodo: PeriodoEvolucao;
}

const QUANTIDADES = [3, 6, 12, 24];

/** Meses que as telas mostram ao abrir. */
export const MESES_AO_ABRIR = 6;

/** Meses à frente do atual que os gráficos de evolução e de faturas mostram (parcelas a vencer). */
export const MESES_A_FRENTE = 4;

/** Anos à frente em que ainda pode haver lançamento. */
const ANOS_A_FRENTE = 5;

const chaveDe = (data: dayjs.Dayjs) => data.format("YYYY-MM");
const nomeCurto = (chave: string) => dayjs(`${chave}-01`).locale("pt-br").format("MMM/YY");

/** Do mês que fica a `de` meses de hoje ao que fica a `ate` meses. */
const emVolta = (hoje: dayjs.Dayjs, de: number, ate: number): PeriodoEvolucao => {
  const mes = hoje.startOf("month");
  return { de: chaveDe(mes.add(de, "month")), ate: chaveDe(mes.add(ate, "month")) };
};

/** "jun/26 a nov/26", ou só "nov/26" quando é um mês. */
export function nomeDoPeriodo({ de, ate }: PeriodoEvolucao): string {
  return de === ate ? nomeCurto(de) : `${nomeCurto(de)} a ${nomeCurto(ate)}`;
}

/** "de jun/26 a nov/26" ou "em nov/26", para dentro de uma frase. */
export function noPeriodo(periodo: PeriodoEvolucao): string {
  return `${periodo.de === periodo.ate ? "em" : "de"} ${nomeDoPeriodo(periodo)}`;
}

/** Todos os meses ("YYYY-MM") de "De" até "Até". */
export function mesesDoPeriodo({ de, ate }: PeriodoEvolucao): string[] {
  const inicio = dayjs(`${de}-01`);
  const quantidade = dayjs(`${ate}-01`).diff(inicio, "month") + 1;
  return Array.from({ length: Math.max(0, quantidade) }, (_, i) => chaveDe(inicio.add(i, "month")));
}

/** Os N meses fechados antes do atual, que ainda está incompleto e puxaria as médias para baixo. */
export const periodoFechado = (quantidade: number, hoje: dayjs.Dayjs) => emVolta(hoje, -quantidade, -1);

/** N meses para trás e N para a frente, com o atual no meio. */
export const periodoDosProventos = (quantidade: number, hoje: dayjs.Dayjs) => emVolta(hoje, -quantidade, quantidade);

/** Os N meses até o atual. */
export const periodoAteHoje = (quantidade: number, hoje: dayjs.Dayjs) => emVolta(hoje, 1 - quantidade, 0);

/** Os N meses até o atual e o seguinte, quando ele já pode ser escolhido (mês futuro só com lançamento). */
export function periodoComProximo(quantidade: number, hoje: dayjs.Dayjs, mesDisponivel: (chave: string) => boolean): PeriodoEvolucao {
  const { de, ate } = periodoAteHoje(quantidade, hoje);
  const proximo = emVolta(hoje, 1, 1).ate;
  return { de, ate: mesDisponivel(proximo) ? proximo : ate };
}

/** Período da linha dos gastos: quando termina no mês atual ou depois, vai até o mês futuro que estiver escolhido no Resumo. */
export function periodoDaLinha(periodo: PeriodoEvolucao, selecionado: string, hoje: dayjs.Dayjs): PeriodoEvolucao {
  const passaDoPeriodo = /^\d{4}-\d{2}$/.test(selecionado) && selecionado > periodo.ate;
  return passaDoPeriodo && periodo.ate >= chaveDe(hoje) ? { ...periodo, ate: selecionado } : periodo;
}

/**
 * Período do gráfico expandido e o das faturas: os N meses até o atual e, à frente, até o último dos 4 meses seguintes
 * que pode ser escolhido (mês futuro só com lançamento).
 */
export function periodoDoAtalho(quantidade: number, hoje: dayjs.Dayjs, mesDisponivel: (chave: string) => boolean): PeriodoEvolucao {
  const { de, ate } = periodoAteHoje(quantidade, hoje);
  const seguintes = mesesDoPeriodo(emVolta(hoje, 1, MESES_A_FRENTE)).filter(mesDisponivel);
  return { de, ate: seguintes.at(-1) ?? ate };
}

/** Período em que o gráfico expandido abre: o da linha dos gastos e, se ela chega ao mês atual, as parcelas a vencer. */
export function periodoDaExpansao(linha: PeriodoEvolucao, hoje: dayjs.Dayjs, mesDisponivel: (chave: string) => boolean): PeriodoEvolucao {
  if (linha.ate < chaveDe(hoje)) return linha;
  const { ate } = periodoDoAtalho(1, hoje, mesDisponivel);
  return { de: linha.de, ate: ate > linha.ate ? ate : linha.ate };
}

/** Atalho "Tudo": do primeiro ao último mês informado; sem nenhum, só o mês atual. */
export function periodoTudo(mesesComLancamento: Iterable<string>, hoje: dayjs.Dayjs): PeriodoEvolucao {
  const meses = [...mesesComLancamento].sort();
  if (meses.length === 0) return { de: chaveDe(hoje), ate: chaveDe(hoje) };
  return { de: meses[0], ate: meses[meses.length - 1] };
}

/** "Tudo" de um gráfico que não passa do mês `ultimo`: do primeiro mês com lançamento até ele. */
export function periodoTudoAte(ultimo: string, mesesComLancamento: Iterable<string>): PeriodoEvolucao {
  const primeiro = [...mesesComLancamento].sort()[0];
  return { de: primeiro && primeiro < ultimo ? primeiro : ultimo, ate: ultimo };
}

/** Os atalhos 3m, 6m, 12m, 24m e Tudo, com o período que cada tela dá a eles. */
export function montarAtalhos(periodoDe: (quantidade: number) => PeriodoEvolucao, tudo: PeriodoEvolucao): Atalho[] {
  return [...QUANTIDADES.map((quantidade) => ({ nome: `${quantidade}m`, periodo: periodoDe(quantidade) })), { nome: "Tudo", periodo: tudo }];
}

/** Atalho que dá exatamente o período informado, para marcá-lo; nenhum quando o período é personalizado. */
export function atalhoDoPeriodo({ de, ate }: PeriodoEvolucao, atalhos: Atalho[]): string | null {
  return atalhos.find(({ periodo }) => periodo.de === de && periodo.ate === ate)?.nome ?? null;
}

/** Até o mês atual. */
export const ateHoje = (chave: string, hoje: dayjs.Dayjs) => chave <= chaveDe(hoje);

/** Até o último mês em que um lançamento pode estar. */
export const ateOLimite = (chave: string, hoje: dayjs.Dayjs) => chave <= chaveDe(hoje.add(ANOS_A_FRENTE, "year"));

/** "De" só pode ser um mês até o "Até". */
export function podeSerDe(chave: string, periodo: PeriodoEvolucao): boolean {
  return chave <= periodo.ate;
}

/** "Até" só pode ser um mês a partir do "De" e que possa ser escolhido (mês futuro só com lançamento). */
export function podeSerAte(chave: string, periodo: PeriodoEvolucao, mesDisponivel: (chave: string) => boolean): boolean {
  return chave >= periodo.de && mesDisponivel(chave);
}

/** O período como fica no endereço: "2026-07_2026-12". */
export const periodoParaUrl = ({ de, ate }: PeriodoEvolucao) => `${de}_${ate}`;

/** Lê o período do endereço. Nulo se não é um período ou se o começo vem depois do fim. */
export function periodoDaUrl(texto: string | null): PeriodoEvolucao | null {
  const partes = /^((?:19|20)\d{2}-(?:0[1-9]|1[0-2]))_((?:19|20)\d{2}-(?:0[1-9]|1[0-2]))$/.exec(texto ?? "");
  return partes && partes[1] <= partes[2] ? { de: partes[1], ate: partes[2] } : null;
}
