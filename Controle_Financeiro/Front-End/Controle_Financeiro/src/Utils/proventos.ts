import dayjs from "dayjs";

import { Finalidade } from "../Types/Finalidade";
import { lerData, type TransacaoComCartao } from "./mesesLancamento";
import { mesesDoPeriodo, type PeriodoEvolucao } from "./periodoEvolucao";

export interface Provento {
  id: number;
  ativo: string;
  valor: number;
  /** "YYYY-MM-DD" */
  data: string;
}

export interface MesDeProventos {
  /** "YYYY-MM" */
  chave: string;
  recebido: number;
  aReceber: number;
  pagamentos: Provento[];
}

export interface Proventos {
  /** Um item por mês do período. */
  meses: MesDeProventos[];
  /** Posição do mês atual em `meses`: negativa ou depois do último quando ele fica fora do período. */
  posicaoDeHoje: number;
  /** Total recebido nos meses acima. */
  recebido: number;
  /** Tudo que ainda vai cair, inclusive depois do último mês acima. */
  aReceber: number;
  /** Do mais perto ao mais distante. */
  futuros: Provento[];
}

/** Proventos são as Receitas da categoria "Rendimentos", com o nome do ativo na descrição. */
export const ehProvento = (t: TransacaoComCartao) => t.finalidadeCategoria === Finalidade.Receita && t.categoriaDescricao === "Rendimentos";

/** Meses ("YYYY-MM") com provento ou investimento, para o atalho "Tudo". O mês atual entra sempre. */
export function mesesDosInvestimentos(transacoes: TransacaoComCartao[], hoje: dayjs.Dayjs): string[] {
  const meses = transacoes
    .filter((t) => ehProvento(t) || t.finalidadeCategoria === Finalidade.Investimento)
    .flatMap((t) => lerData(t.data)?.format("YYYY-MM") ?? []);
  return [...meses, hoje.format("YYYY-MM")];
}

const somar = (proventos: Provento[]) => proventos.reduce((soma, { valor }) => soma + Math.round(valor * 100), 0) / 100;

/** Recebido e a receber em cada mês do período. Nulo quando a conta não tem nenhum provento. */
export function analisarProventos(transacoes: TransacaoComCartao[], periodo: PeriodoEvolucao, hoje: dayjs.Dayjs): Proventos | null {
  const proventos = transacoes
    .filter(ehProvento)
    .flatMap((t) => {
      const data = lerData(t.data)?.format("YYYY-MM-DD");
      return data ? [{ id: t.id, ativo: t.descricao.trim(), valor: t.valor, data }] : [];
    })
    .sort((a, b) => a.data.localeCompare(b.data) || a.ativo.localeCompare(b.ativo, "pt-BR"));
  if (proventos.length === 0) return null;

  const dia = hoje.format("YYYY-MM-DD");
  const jaCaiu = ({ data }: Provento) => data <= dia;
  const meses = mesesDoPeriodo(periodo).map((chave) => {
    const pagamentos = proventos.filter(({ data }) => data.startsWith(chave));
    return { chave, pagamentos, recebido: somar(pagamentos.filter(jaCaiu)), aReceber: somar(pagamentos.filter((p) => !jaCaiu(p))) };
  });
  const futuros = proventos.filter((p) => !jaCaiu(p));

  return {
    meses,
    posicaoDeHoje: hoje.startOf("month").diff(dayjs(`${periodo.de}-01`), "month"),
    recebido: somar(meses.flatMap(({ pagamentos }) => pagamentos.filter(jaCaiu))),
    aReceber: somar(futuros),
    futuros,
  };
}
