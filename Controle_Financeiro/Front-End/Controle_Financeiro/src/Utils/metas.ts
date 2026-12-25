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

export interface MetaCalculada extends Omit<Meta, "guardado"> {
  /** O que a pessoa informou que já tinha antes. */
  inicial: number;
  /** Total de hoje: o inicial mais a sobra dos meses fechados. */
  guardado: number;
  /** Quanto o mês atual deve somar (ou tirar, se negativo) quando fechar. */
  previsto: number;
}

export interface SobraDoCard {
  /** Sobra do mês passado; `null` quando nenhuma meta existia nele. */
  mesPassado: number | null;
  mesAtual: number;
}

/**
 * Soma às metas, na ordem recebida, a sobra de cada mês desde que existem. Mês positivo enche da primeira para a última;
 * o que passa de todas vira reserva. Mês negativo gasta a reserva e depois tira da última para a primeira.
 * O mês atual (`mesAtual`, "YYYY-MM") é só previsão. As contas são em centavos.
 */
export function calcularMetas(metas: Meta[], sobraDe: (mes: string) => number, mesAtual: string): { metas: MetaCalculada[]; sobra: SobraDoCard } {
  const centavos = (valor: number) => Math.round(valor * 100);
  // O site publica antes da API: por alguns minutos a resposta ainda vem sem `desde`.
  const inicio = (meta: Meta) => meta.desde?.slice(0, 7) ?? mesAtual;
  const totais = metas.map((meta) => centavos(meta.guardado));
  let reserva = 0;

  function aplicar(mes: string) {
    let sobra = centavos(sobraDe(mes));
    const indices = metas.map((_, i) => i).filter((i) => inicio(metas[i]) <= mes);

    if (sobra >= 0) {
      for (const i of indices) {
        const cabe = Math.min(sobra, Math.max(centavos(metas[i].valor) - totais[i], 0));
        totais[i] += cabe;
        sobra -= cabe;
      }
      reserva += sobra;
      return;
    }

    let falta = -sobra;
    const daReserva = Math.min(falta, reserva);
    reserva -= daReserva;
    falta -= daReserva;
    for (const i of indices.reverse()) {
      const tirado = Math.min(falta, totais[i]);
      totais[i] -= tirado;
      falta -= tirado;
    }
  }

  const primeiro = metas.map(inicio).sort()[0] ?? mesAtual;
  for (let mes = primeiro; mes < mesAtual; mes = mesSeguinte(mes)) aplicar(mes);
  const fechados = [...totais];
  aplicar(mesAtual);

  const mesPassado = dayjs(`${mesAtual}-01`).subtract(1, "month").format("YYYY-MM");
  return {
    metas: metas.map((meta, i) => ({ ...meta, inicial: meta.guardado, guardado: fechados[i] / 100, previsto: (totais[i] - fechados[i]) / 100 })),
    sobra: { mesPassado: primeiro <= mesPassado ? sobraDe(mesPassado) : null, mesAtual: sobraDe(mesAtual) },
  };
}

const mesSeguinte = (mes: string) => dayjs(`${mes}-01`).add(1, "month").format("YYYY-MM");

const concluida = (meta: MetaCalculada) => meta.guardado >= meta.valor;

/** As abertas, na ordem em que enchem, e as concluídas. */
export function separarMetas(metas: MetaCalculada[]) {
  return { abertas: metas.filter((meta) => !concluida(meta)), concluidas: metas.filter(concluida) };
}

export interface OpcaoDeOrdem {
  /** Posição entre todas as metas, a partir de 1, como a API espera. */
  posicao: number;
  rotulo: string;
}

/** Lugares em que uma meta pode ficar entre as outras abertas. `id` é o da meta em edição, ou `null` para uma nova. */
export function opcoesDeOrdem(metas: MetaCalculada[], id: number | null): OpcaoDeOrdem[] {
  const outras = metas.filter((meta) => meta.id !== id);
  const { abertas } = separarMetas(outras);
  if (abertas.length === 0) return [];
  return [
    { posicao: outras.indexOf(abertas[0]) + 1, rotulo: `1º, antes de ${abertas[0].nome}` },
    ...abertas.map((meta, i) => ({ posicao: outras.indexOf(meta) + 2, rotulo: `${i + 2}º, depois de ${meta.nome}` })),
  ];
}
