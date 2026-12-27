import type dayjs from "dayjs";

import { Finalidade } from "../Types/Finalidade";
import type { MesesDaAnalise } from "./analise";
import { lerData, type TransacaoComCartao } from "./mesesLancamento";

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
  /** Tantos meses para trás e para a frente quanto o período, com o mês atual no meio. */
  meses: MesDeProventos[];
  /** Total recebido nos meses acima. */
  recebido: number;
  /** Tudo que ainda vai cair, inclusive depois do último mês acima. */
  aReceber: number;
  noProximoMes: number;
  /** Do mais perto ao mais distante. */
  futuros: Provento[];
}

const somar = (proventos: Provento[]) => proventos.reduce((soma, { valor }) => soma + Math.round(valor * 100), 0) / 100;

/** Proventos são as Receitas da categoria "Rendimentos", com o nome do ativo na descrição. Nulo quando não há nenhum. */
export function analisarProventos(transacoes: TransacaoComCartao[], quantidade: MesesDaAnalise, hoje: dayjs.Dayjs): Proventos | null {
  const proventos = transacoes
    .filter((t) => t.finalidadeCategoria === Finalidade.Receita && t.categoriaDescricao === "Rendimentos")
    .flatMap((t) => {
      const data = lerData(t.data)?.format("YYYY-MM-DD");
      return data ? [{ id: t.id, ativo: t.descricao.trim(), valor: t.valor, data }] : [];
    })
    .sort((a, b) => a.data.localeCompare(b.data) || a.ativo.localeCompare(b.ativo, "pt-BR"));
  if (proventos.length === 0) return null;

  const dia = hoje.format("YYYY-MM-DD");
  const jaCaiu = ({ data }: Provento) => data <= dia;
  const meses = Array.from({ length: quantidade * 2 + 1 }, (_, i) => {
    const chave = hoje.startOf("month").add(i - quantidade, "month").format("YYYY-MM");
    const pagamentos = proventos.filter(({ data }) => data.startsWith(chave));
    return { chave, pagamentos, recebido: somar(pagamentos.filter(jaCaiu)), aReceber: somar(pagamentos.filter((p) => !jaCaiu(p))) };
  });
  const futuros = proventos.filter((p) => !jaCaiu(p));

  return {
    meses,
    recebido: somar(meses.flatMap(({ pagamentos }) => pagamentos.filter(jaCaiu))),
    aReceber: somar(futuros),
    noProximoMes: meses[quantidade + 1].aReceber,
    futuros,
  };
}
