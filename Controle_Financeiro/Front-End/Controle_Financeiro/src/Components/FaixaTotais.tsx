import { formatarPercentual, formatarValor } from "../Utils/formatarValor";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { percentualDaReceita } from "../Utils/resumo";

import { Button } from "./Button";

interface FaixaTotaisProps {
  receitas: number;
  despesas: number;
  investimentos: number;
  saldo: number;
  quantidadeLancamentos: number;
  /** Abre a janela de exportar; sem ele, o botão não aparece. */
  onExportar?: () => void;
  /** Abre o resumo para o imposto de renda; sem ele, o botão não aparece. */
  onImposto?: () => void;
}

function Total({ id, rotulo, valor, cor }: { id: string; rotulo: string; valor: number; cor: string }) {
  const { oculto } = useValoresVisiveis();
  return (
    <div data-testid={`indicador-${id}`} className="min-w-0 rounded-xl bg-espuma px-3 py-2.5 md:bg-transparent md:px-0 md:py-0">
      <p className="text-xs font-medium text-texto-suave">{rotulo}</p>
      <p data-testid={`valor-${id}`} className={`whitespace-nowrap tabular-nums text-lg font-bold tracking-tight md:text-xl xl:text-2xl ${cor}`}>
        {formatarValor(valor, { oculto })}
      </p>
    </div>
  );
}

/** Faixa de totais da Visão geral: no celular, grade 2x2; no computador, em linha com o saldo em bloco escuro. */
export function FaixaTotais({ receitas, despesas, investimentos, saldo, quantidadeLancamentos, onExportar, onImposto }: FaixaTotaisProps) {
  const { oculto } = useValoresVisiveis();
  const numero = percentualDaReceita(receitas, despesas);
  const percentual = numero === null ? null : formatarPercentual(numero, { oculto });
  const lancamentos = `${quantidadeLancamentos} ${quantidadeLancamentos === 1 ? "lançamento" : "lançamentos"}`;

  return (
    <section
      data-testid="indicadores"
      aria-label="Totais do mês"
      className="flex flex-col gap-4 rounded-2xl border border-borda bg-white p-4 shadow-lg shadow-abismo/25 md:flex-row md:items-center md:justify-between sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:block">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-tinta">Resumo do mês</p>
          <p data-testid="resumo-lancamentos" className="mt-1 text-sm text-texto-suave">
            {lancamentos}
            {percentual !== null && ` · ${percentual} da receita gasta`}
          </p>
        </div>
        {(onExportar || onImposto) && (
          <div className="flex flex-wrap gap-2 md:mt-3">
            {onExportar && <Button label="Exportar" variant="acao" onClick={onExportar} />}
            {onImposto && <Button label="Imposto de renda" variant="acao" onClick={onImposto} />}
          </div>
        )}
      </div>

      <div data-testid="grade-totais" className="grid grid-cols-2 gap-2 md:flex md:items-center md:gap-6 xl:gap-9">
        <Total id="receitas" rotulo="Receitas" valor={receitas} cor="text-receita" />
        <Total id="despesas" rotulo={percentual === null ? "Despesas" : `Despesas · ${percentual}`} valor={despesas} cor="text-despesa" />
        <Total id="investimentos" rotulo="Investimentos" valor={investimentos} cor="text-investimento" />
        <div data-testid="indicador-saldo" className="min-w-0 rounded-xl bg-abismo px-3 py-2.5 md:px-4 md:py-3">
          <p className="text-xs font-medium text-white/75">Saldo final</p>
          <p
            data-testid="valor-saldo"
            className={`whitespace-nowrap tabular-nums text-lg font-bold tracking-tight md:text-xl xl:text-2xl ${saldo >= 0 ? "text-receita-clara" : "text-despesa-clara"}`}
          >
            {formatarValor(saldo, { oculto })}
          </p>
        </div>
      </div>
    </section>
  );
}
