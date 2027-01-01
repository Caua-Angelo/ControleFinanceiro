import { MonthPicker } from "./MonthPicker";
import { atalhoDoPeriodo, podeSerAte, podeSerDe, type Atalho, type PeriodoEvolucao } from "../Utils/periodoEvolucao";

export interface CamposDoPeriodoProps {
  /** Começo dos ids dos campos, para poder haver mais de um na página. */
  id: string;
  periodo: PeriodoEvolucao;
  onPeriodo: (periodo: PeriodoEvolucao) => void;
  atalhos: Atalho[];
  /** Mês ("YYYY-MM") que pode ser escolhido em "Até". */
  mesDisponivel: (chave: string) => boolean;
  /** Dica do mês que `mesDisponivel` recusa. */
  dicaIndisponivel?: string;
  permiteAnoSeguinte: (ano: number) => boolean;
  /** Um campo embaixo do outro, para caber num painel estreito. */
  empilhado?: boolean;
}

/** Período livre: "De" e "Até" (mês e ano) e atalhos 3m, 6m, 12m, 24m e Tudo. */
export function CamposDoPeriodo({ id, periodo, onPeriodo, atalhos, mesDisponivel, dicaIndisponivel, permiteAnoSeguinte, empilhado = false }: CamposDoPeriodoProps) {
  const atalhoAtivo = atalhoDoPeriodo(periodo, atalhos);
  const classeDoCampo = empilhado ? "flex flex-col items-center gap-1" : "flex items-center gap-1.5";
  // No painel estreito, o maior nome ("Novembro de 2026") cabe numa linha só.
  const classeDoMes = empilhado
    ? "botao-contorno flex w-42 items-center justify-between gap-1 whitespace-nowrap rounded-lg border border-borda bg-espuma px-2 py-2 text-left text-sm font-medium text-texto outline-none transition focus:border-tinta focus-visible:ring-4 focus-visible:ring-tinta"
    : undefined;
  const classeDoRotulo = "text-xs font-bold uppercase tracking-wide text-texto-suave";

  return (
    <div data-testid={`periodo-${id}`} className={`flex flex-col gap-2 ${empilhado ? "items-center" : "sm:items-end"}`}>
      <div className={empilhado ? "flex flex-col gap-3" : "flex flex-wrap items-center gap-x-3 gap-y-2"}>
        <div className={classeDoCampo}>
          <span id={`rotulo-de-${id}`} className={classeDoRotulo}>
            De
          </span>
          <MonthPicker
            id={`${id}-de`}
            ariaLabelledby={`rotulo-de-${id}`}
            permiteTodos={false}
            value={periodo.de}
            onChange={(de) => podeSerDe(de, periodo) && onPeriodo({ ...periodo, de })}
            isMesDisponivel={(chave) => podeSerDe(chave, periodo)}
            dicaDoMes={() => "Vem depois do mês final"}
            permiteAnoSeguinte={(ano) => ano < Number(periodo.ate.slice(0, 4))}
            centralizado={empilhado}
            className={classeDoMes}
          />
        </div>
        <div className={classeDoCampo}>
          <span id={`rotulo-ate-${id}`} className={classeDoRotulo}>
            Até
          </span>
          <MonthPicker
            id={`${id}-ate`}
            ariaLabelledby={`rotulo-ate-${id}`}
            permiteTodos={false}
            value={periodo.ate}
            onChange={(ate) => podeSerAte(ate, periodo, mesDisponivel) && onPeriodo({ ...periodo, ate })}
            isMesDisponivel={(chave) => podeSerAte(chave, periodo, mesDisponivel)}
            dicaDoMes={(chave) => (chave < periodo.de ? "Vem antes do mês inicial" : dicaIndisponivel)}
            permiteAnoSeguinte={permiteAnoSeguinte}
            centralizado={empilhado}
            className={classeDoMes}
          />
        </div>
      </div>
      <div className="inline-flex w-fit flex-wrap rounded-lg bg-espuma p-0.5" role="group" aria-label="Atalhos de período">
        {atalhos.map(({ nome, periodo: doAtalho }) => (
          <button
            key={nome}
            type="button"
            aria-pressed={atalhoAtivo === nome}
            onClick={() => onPeriodo(doAtalho)}
            className={`alvo-toque rounded-md px-2.5 py-1.5 text-xs font-bold transition ${atalhoAtivo === nome ? "bg-superficie text-texto shadow-sm" : "text-texto-suave hover:text-texto"}`}
          >
            {nome}
          </button>
        ))}
      </div>
    </div>
  );
}
