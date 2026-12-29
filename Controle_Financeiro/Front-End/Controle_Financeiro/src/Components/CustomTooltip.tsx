import { sobraDoMes } from "../Utils/barraReceita";
import { formatarPercentual, formatarValor } from "../Utils/formatarValor";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

type DadosDoMes = {
  receita?: number;
  despesa?: number;
  investimento?: number;
  percentualGasto?: number | null;
};

type TooltipPayloadItem = {
  dataKey: string;
  value: number;
  name: string;
  payload?: DadosDoMes;
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
};

interface DadosDoMesProps {
  receita: number;
  despesa: number;
  investimento: number;
  percentualGasto: number | null;
}

/** Receitas, Despesas, Investimentos, % da receita gasto e quanto sobrou num mês: usado na dica do gráfico e na caixinha do mês clicado. */
export function DadosDoMes({ receita, despesa, investimento, percentualGasto }: DadosDoMesProps) {
  const { oculto } = useValoresVisiveis();
  const passouDaReceita = !oculto && percentualGasto !== null && percentualGasto > 100;
  const sobrou = sobraDoMes(receita, despesa, investimento);
  const faltou = !oculto && sobrou < 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-barra-receita" />
          <span className="text-sm text-receita">Receitas</span>
        </div>
        <span className="text-sm font-medium">{formatarValor(receita, { oculto })}</span>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-barra-despesa" />
          <span className="text-sm text-despesa">Despesas</span>
        </div>
        <span className="text-sm font-medium">{formatarValor(despesa, { oculto })}</span>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-barra-investimento" />
          <span className="text-sm text-investimento">Investimentos</span>
        </div>
        <span className="text-sm font-medium">
          {/* Mês com mais vendas do que compras: o custo das ações vendidas voltou para a conta. */}
          {investimento < 0 ? `${formatarValor(-investimento, { oculto })} resgatado` : formatarValor(investimento, { oculto })}
        </span>
      </div>

      <div className="border-t border-borda pt-2 flex items-center justify-between gap-4">
        <span className="text-sm text-texto">Quanto da receita foi gasto</span>
        <span data-testid="percentual-gasto" className={`text-sm font-bold ${passouDaReceita ? "text-despesa" : "text-texto"}`}>
          {percentualGasto === null ? "—" : formatarPercentual(percentualGasto, { oculto })}
        </span>
      </div>

      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-texto">{faltou ? "Faltou" : "Sobrou"} no mês</span>
        <span data-testid="sobrou-no-mes" className={`text-sm font-bold ${faltou ? "text-despesa" : "text-texto"}`}>
          {formatarValor(Math.abs(sobrou), { oculto })}
        </span>
      </div>
    </div>
  );
}

// Dica do gráfico de evolução: receita, despesas, investimentos, quanto da receita foi gasto e quanto sobrou.
export function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const dados = payload[0].payload ?? {};

  return (
    <div className="bg-superficie border border-borda rounded-lg shadow-lg px-4 py-3 min-w-55">
      <p className="text-sm font-semibold text-texto-suave mb-3">{label}</p>
      <DadosDoMes
        receita={dados.receita ?? 0}
        despesa={dados.despesa ?? 0}
        investimento={dados.investimento ?? 0}
        percentualGasto={dados.percentualGasto ?? null}
      />
    </div>
  );
}
