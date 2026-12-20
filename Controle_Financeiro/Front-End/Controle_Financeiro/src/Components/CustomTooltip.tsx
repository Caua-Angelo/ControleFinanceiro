import { formatarValor } from "../Utils/formatarValor";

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

function formatarPercentual(valor: number) {
  return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%`;
}

// Dica do gráfico de evolução: receita, despesas, investimentos e quanto da receita foi gasto.
export function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const dados = payload[0].payload ?? {};
  const receita = dados.receita ?? 0;
  const despesa = dados.despesa ?? 0;
  const investimento = dados.investimento ?? 0;
  const percentual = dados.percentualGasto ?? null;
  const passouDaReceita = percentual !== null && percentual > 100;

  return (
    <div className="bg-white border border-borda rounded-lg shadow-lg px-4 py-3 min-w-55">
      <p className="text-sm font-semibold text-texto-suave mb-3">{label}</p>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-receita" />
            <span className="text-sm text-receita">Receitas</span>
          </div>
          <span className="text-sm font-medium">{formatarValor(receita)}</span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-despesa" />
            <span className="text-sm text-despesa">Despesas</span>
          </div>
          <span className="text-sm font-medium">{formatarValor(despesa)}</span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-investimento" />
            <span className="text-sm text-investimento">Investimentos</span>
          </div>
          <span className="text-sm font-medium">{formatarValor(investimento)}</span>
        </div>

        <div className="border-t border-borda pt-2 flex items-center justify-between gap-4">
          <span className="text-sm text-abismo">% da receita gasto</span>
          <span data-testid="percentual-gasto" className={`text-sm font-bold ${passouDaReceita ? "text-despesa" : "text-abismo"}`}>
            {percentual === null ? "—" : formatarPercentual(percentual)}
          </span>
        </div>
      </div>
    </div>
  );
}
