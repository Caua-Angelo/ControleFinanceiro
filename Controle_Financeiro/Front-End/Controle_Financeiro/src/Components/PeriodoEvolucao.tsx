import dayjs from "dayjs";

import { MonthPicker } from "./MonthPicker";
import { ATALHOS_PERIODO, atalhoDoPeriodo, periodoDoAtalho, periodoTudo, podeSerAte, podeSerDe, type PeriodoEvolucao } from "../Utils/periodoEvolucao";

interface PeriodoEvolucaoProps {
  periodo: PeriodoEvolucao;
  onPeriodo: (periodo: PeriodoEvolucao) => void;
  /** Mês ("YYYY-MM") que pode ser escolhido no Período (mês futuro só com lançamento). */
  mesDisponivel: (chave: string) => boolean;
  permiteAnoSeguinte: (ano: number) => boolean;
  mesesComLancamento: Iterable<string>;
}

const rotuloAtalho = (atalho: (typeof ATALHOS_PERIODO)[number]) => (atalho === "tudo" ? "Tudo" : `${atalho}m`);

/** Período livre do gráfico expandido: "De" e "Até" (mês e ano) e atalhos 3m, 6m, 12m, 24m e Tudo. */
export function PeriodoEvolucaoControles({ periodo, onPeriodo, mesDisponivel, permiteAnoSeguinte, mesesComLancamento }: PeriodoEvolucaoProps) {
  const hoje = dayjs();
  const atalhoAtivo = atalhoDoPeriodo(periodo, hoje, mesDisponivel, mesesComLancamento);

  return (
    <div data-testid="periodo-evolucao" className="flex flex-col gap-2 sm:items-end">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex items-center gap-1.5">
          <span id="rotulo-de-evolucao" className="text-xs font-bold uppercase tracking-wide text-texto-suave">
            De
          </span>
          <MonthPicker
            id="evolucao-de"
            ariaLabelledby="rotulo-de-evolucao"
            permiteTodos={false}
            value={periodo.de}
            onChange={(de) => podeSerDe(de, periodo) && onPeriodo({ ...periodo, de })}
            isMesDisponivel={(chave) => podeSerDe(chave, periodo)}
            permiteAnoSeguinte={(ano) => ano < Number(periodo.ate.slice(0, 4))}
          />
        </div>
        <div className="flex items-center gap-1.5">
          <span id="rotulo-ate-evolucao" className="text-xs font-bold uppercase tracking-wide text-texto-suave">
            Até
          </span>
          <MonthPicker
            id="evolucao-ate"
            ariaLabelledby="rotulo-ate-evolucao"
            permiteTodos={false}
            value={periodo.ate}
            onChange={(ate) => podeSerAte(ate, periodo, mesDisponivel) && onPeriodo({ ...periodo, ate })}
            isMesDisponivel={(chave) => podeSerAte(chave, periodo, mesDisponivel)}
            permiteAnoSeguinte={permiteAnoSeguinte}
          />
        </div>
      </div>
      <div className="inline-flex w-fit flex-wrap rounded-lg bg-espuma p-0.5" role="group" aria-label="Atalhos de período">
        {ATALHOS_PERIODO.map((atalho) => (
          <button
            key={atalho}
            type="button"
            aria-pressed={atalhoAtivo === atalho}
            onClick={() => onPeriodo(atalho === "tudo" ? periodoTudo(mesesComLancamento, hoje) : periodoDoAtalho(atalho, hoje, mesDisponivel))}
            className={`alvo-toque rounded-md px-2.5 py-1.5 text-xs font-bold transition ${atalhoAtivo === atalho ? "bg-superficie text-texto shadow-sm" : "text-texto-suave hover:text-texto"}`}
          >
            {rotuloAtalho(atalho)}
          </button>
        ))}
      </div>
    </div>
  );
}
