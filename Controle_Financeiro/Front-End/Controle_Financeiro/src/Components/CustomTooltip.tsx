import { formatarValor } from "../Utils/formatarValor";
type TooltipPayloadItem = {
  dataKey: string;
  value: number;
  name: string;
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
};

export function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const receita = payload.find((item) => item.dataKey === "receita");
  const despesa = payload.find((item) => item.dataKey === "despesa");
  const investimento = payload.find((item) => item.dataKey === "investimento");
  const saldo = payload.find((item) => item.dataKey === "saldoAcumulado");
  const saldoValor = saldo?.value ?? 0;

  return (
    <div className="bg-white border border-borda rounded-lg shadow-lg px-4 py-3 min-w-55">
      <p className="text-sm font-semibold text-texto-suave mb-3">{label}</p>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-receita" />
            <span className="text-sm text-receita">Receitas</span>
          </div>
          <span className="text-sm font-medium">{formatarValor(receita?.value ?? 0)}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-despesa" />
            <span className="text-sm text-despesa">Despesas</span>
          </div>
          <span className="text-sm font-medium">{formatarValor(despesa?.value ?? 0)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-investimento" />
            <span className="text-sm text-investimento">Investimentos</span>
          </div>
          <span className="text-sm font-medium">{formatarValor(investimento?.value ?? 0)}</span>
        </div>

        <div className="border-t pt-2  flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 mr-2 rounded-full ${saldoValor >= 0 ? "bg-receita" : "bg-despesa"}`} />

            <span className={`text-sm mr-2  font-semibold ${saldoValor >= 0 ? "text-receita" : "text-despesa"}`}>Saldo acumulado</span>
          </div>

          <span className={`text-sm font-bold ${saldoValor >= 0 ? "text-receita" : "text-despesa"}`}>{formatarValor(saldoValor)}</span>
        </div>
      </div>
    </div>
  );
}
