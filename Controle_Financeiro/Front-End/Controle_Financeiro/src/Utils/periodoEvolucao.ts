import dayjs from "dayjs";

export interface PeriodoEvolucao {
  /** Primeiro mês ("YYYY-MM"). */
  de: string;
  /** Último mês ("YYYY-MM"), inclusive. */
  ate: string;
}

export type AtalhoPeriodo = 3 | 6 | 12 | 24 | "tudo";

export const ATALHOS_PERIODO: AtalhoPeriodo[] = [3, 6, 12, 24, "tudo"];

/** Meses à frente do atual que os gráficos de evolução mostram (parcelas a vencer). */
export const MESES_A_FRENTE = 4;

const chaveDe = (data: dayjs.Dayjs) => data.format("YYYY-MM");

/** Meses da linha dos gastos: os `quantidade` meses até o atual e os 4 seguintes. */
export function periodoDaLinha(quantidade: number, hoje: dayjs.Dayjs): PeriodoEvolucao {
  return { de: chaveDe(hoje.subtract(quantidade - 1, "month")), ate: chaveDe(hoje.add(MESES_A_FRENTE, "month")) };
}

/**
 * Atalho 3m, 6m, 12m ou 24m: os N meses até o atual e, à frente, até o último dos 4 meses seguintes que pode ser
 * escolhido (mês futuro só com lançamento).
 */
export function periodoDoAtalho(quantidade: number, hoje: dayjs.Dayjs, mesDisponivel: (chave: string) => boolean): PeriodoEvolucao {
  let ate = chaveDe(hoje);
  for (let i = 1; i <= MESES_A_FRENTE; i++) {
    const chave = chaveDe(hoje.add(i, "month"));
    if (mesDisponivel(chave)) ate = chave;
  }
  return { de: chaveDe(hoje.subtract(quantidade - 1, "month")), ate };
}

/** Atalho "Tudo": do primeiro ao último mês com lançamento; sem lançamento, só o mês atual. */
export function periodoTudo(mesesComLancamento: Iterable<string>, hoje: dayjs.Dayjs): PeriodoEvolucao {
  const meses = [...mesesComLancamento].sort();
  if (meses.length === 0) return { de: chaveDe(hoje), ate: chaveDe(hoje) };
  return { de: meses[0], ate: meses[meses.length - 1] };
}

/** Atalho que dá exatamente o período informado, para marcá-lo; nenhum quando o período é personalizado. */
export function atalhoDoPeriodo(
  periodo: PeriodoEvolucao,
  hoje: dayjs.Dayjs,
  mesDisponivel: (chave: string) => boolean,
  mesesComLancamento: Iterable<string>,
): AtalhoPeriodo | null {
  const igual = (outro: PeriodoEvolucao) => outro.de === periodo.de && outro.ate === periodo.ate;
  for (const atalho of ATALHOS_PERIODO) {
    if (atalho === "tudo" ? igual(periodoTudo(mesesComLancamento, hoje)) : igual(periodoDoAtalho(atalho, hoje, mesDisponivel))) return atalho;
  }
  return null;
}

/** "De" só pode ser um mês até o "Até". */
export function podeSerDe(chave: string, periodo: PeriodoEvolucao): boolean {
  return chave <= periodo.ate;
}

/** "Até" só pode ser um mês a partir do "De" e que possa ser escolhido (mês futuro só com lançamento). */
export function podeSerAte(chave: string, periodo: PeriodoEvolucao, mesDisponivel: (chave: string) => boolean): boolean {
  return chave >= periodo.de && mesDisponivel(chave);
}
