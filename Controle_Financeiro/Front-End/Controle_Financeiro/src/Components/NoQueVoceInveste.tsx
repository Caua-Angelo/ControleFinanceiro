import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import type { Analise } from "../Utils/analise";
import { formatarParte } from "../Utils/formatarValor";
import { valorSemCentavos } from "../Utils/resumo";
import { CardDaAnalise, Vazio } from "./CardDaAnalise";
import { Rosca } from "./Rosca";

const ATIVOS = 3;

/** Uma cor para cada uma das 6 categorias de investimento. */
const CORES_DOS_INVESTIMENTOS = [
  { fatia: "stroke-barra-investimento", ponto: "bg-barra-investimento" },
  { fatia: "stroke-fatia-azul-clara", ponto: "bg-fatia-azul-clara" },
  { fatia: "stroke-fatia-laranja", ponto: "bg-fatia-laranja" },
  { fatia: "stroke-fatia-verde", ponto: "bg-fatia-verde" },
  { fatia: "stroke-fatia-rosa", ponto: "bg-fatia-rosa" },
  { fatia: "stroke-fatia-cinza", ponto: "bg-fatia-cinza" },
];

/** Em que categorias e ativos o dinheiro foi posto nos meses fechados do período. Sem mês fechado, `analise` é nula. */
export function NoQueVoceInveste({ analise, oculto }: { analise: Analise | null; oculto: boolean }) {
  const dinheiro = (valor: number) => valorSemCentavos(valor, { oculto });
  const grupos = analise?.investimentosPorCategoria ?? [];
  const ativos = analise?.ativos ?? [];
  const meses = analise?.meses ?? [];
  const noPeriodo = meses.length === 1 ? `em ${dayjs(`${meses[0].chave}-01`).locale("pt-br").format("MMMM")}` : `em ${meses.length} meses`;
  const totalInvestido = grupos.reduce((soma, grupo) => soma + grupo.total, 0);

  return (
    <CardDaAnalise titulo="No que você investe">
      {ativos.length === 0 ? (
        <Vazio>Nenhum investimento no período.</Vazio>
      ) : (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-9 gap-y-6">
          <Rosca fatias={grupos.map((grupo, i) => ({ valor: grupo.total, cor: CORES_DOS_INVESTIMENTOS[i % CORES_DOS_INVESTIMENTOS.length].fatia }))} oculto={oculto} className="size-48">
            {(apontada) => {
              const grupo = apontada === null ? null : grupos[apontada];
              return (
                <>
                  <strong className="text-2xl tabular-nums text-texto">{grupo ? formatarParte(grupo.percentual, { oculto }) : dinheiro(totalInvestido)}</strong>
                  <span className="max-w-28 text-sm text-texto-suave">{grupo ? `está em ${grupo.nome}` : noPeriodo}</span>
                </>
              );
            }}
          </Rosca>
          <div className="min-w-52 flex-1">
            <ul className="space-y-4">
              {grupos.map((grupo, i) => (
                <li key={grupo.nome} className="flex items-center gap-3">
                  <span aria-hidden="true" className={`size-3.5 shrink-0 rounded-full ${CORES_DOS_INVESTIMENTOS[i % CORES_DOS_INVESTIMENTOS.length].ponto}`} />
                  <span className="min-w-0 flex-1 text-texto wrap-break-word">{grupo.nome}</span>
                  <strong className="tabular-nums text-texto">{formatarParte(grupo.percentual, { oculto })}</strong>
                </li>
              ))}
            </ul>
            <ul aria-label="Onde você mais colocou dinheiro" className="mt-5 flex flex-wrap gap-2">
              {ativos.slice(0, ATIVOS).map((ativo) => (
                <li key={ativo.nome} className="rounded-full bg-espuma px-3 py-1 text-sm text-texto">
                  {ativo.nome} <strong className="ml-1 tabular-nums">{dinheiro(ativo.total)}</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </CardDaAnalise>
  );
}
