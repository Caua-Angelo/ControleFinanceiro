import dayjs from "dayjs";

import type { Meta } from "../Services/MetaService";

export interface ProgressoMeta {
  concluida: boolean;
  prazoVencido: boolean;
  /** % inteiro, arredondado para baixo: só chega a 100 quando a meta foi alcançada. */
  percentual: number;
  falta: number;
  /** Quanto guardar por mês até o prazo; `null` sem prazo, com ele vencido ou com a meta concluída. */
  porMes: number | null;
}

/** Situação da meta no dia `hoje` ("YYYY-MM-DD"). As contas são em centavos, para não sobrar fração. */
export function progressoDaMeta({ valor, guardado, prazo }: Pick<Meta, "valor" | "guardado" | "prazo">, hoje: string): ProgressoMeta {
  const alvo = Math.round(valor * 100);
  const juntado = Math.round(guardado * 100);
  const falta = Math.max(alvo - juntado, 0);
  const concluida = falta === 0;

  // O mês atual e o do prazo contam: em dezembro, uma meta até junho tem 7 meses.
  const meses = prazo ? dayjs(prazo).startOf("month").diff(dayjs(hoje).startOf("month"), "month") + 1 : null;

  return {
    concluida,
    prazoVencido: !concluida && meses !== null && meses <= 0,
    percentual: Math.min(Math.floor((juntado * 100) / alvo), 100),
    falta: falta / 100,
    porMes: !concluida && meses !== null && meses > 0 ? Math.ceil(falta / meses) / 100 : null,
  };
}

/** Na ordem em que foram criadas, com as concluídas no fim. */
export function ordenarMetas(metas: Meta[]) {
  const concluida = (meta: Meta) => Number(meta.guardado >= meta.valor);
  return [...metas].sort((a, b) => concluida(a) - concluida(b) || a.id - b.id);
}
