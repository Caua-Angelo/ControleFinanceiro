import dayjs from "dayjs";

import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { grupoDoLancamento, type GrupoLancamento } from "../theme/coresDoTipo";
import { formatarValor } from "../Utils/formatarValor";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { lerData } from "../Utils/mesesLancamento";

interface UltimasTransacoesProps {
  transacoes: TransacaoResponse[];
  quantidade?: number;
  carregando?: boolean;
  onVerTodas: () => void;
}

const ESTILO: Record<GrupoLancamento, { sinal: string; texto: string; rotulo: string }> = {
  receita: { sinal: "+", texto: "text-receita", rotulo: "Entrada" },
  despesa: { sinal: "−", texto: "text-despesa", rotulo: "Saída" },
  investimento: { sinal: "−", texto: "text-investimento", rotulo: "Investimento" },
};

/** As transações mais recentes do mês, na coluna da Visão geral. */
export function UltimasTransacoes({ transacoes, quantidade = 4, carregando = false, onVerTodas }: UltimasTransacoesProps) {
  const { oculto } = useValoresVisiveis();
  const ultimas = [...transacoes].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()).slice(0, quantidade);

  return (
    <section data-testid="ultimas-transacoes" className="rounded-2xl border border-borda bg-white p-4 shadow-lg shadow-abismo/25 sm:p-5">
      <div className="flex items-center justify-between gap-3 border-b border-borda pb-3">
        <h2 className="text-base font-bold text-abismo">Últimas transações</h2>
        <button type="button" onClick={onVerTodas} className="alvo-toque text-sm font-semibold text-tinta-escura hover:underline">
          Ver todas →
        </button>
      </div>

      {carregando ? (
        <p className="py-3 text-sm text-texto-suave">Carregando...</p>
      ) : ultimas.length === 0 ? (
        <p className="py-3 text-sm text-texto-suave">Nenhuma transação neste mês.</p>
      ) : (
        <ul className="divide-y divide-borda">
          {ultimas.map((t) => {
            const estilo = ESTILO[grupoDoLancamento(t.tipo, t.finalidadeCategoria)];
            const data = lerData(t.data);
            return (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0 truncate text-abismo">
                  {data ? dayjs(data).format("DD/MM") : t.data} · {t.descricao}
                  <span className="sr-only"> ({estilo.rotulo})</span>
                </span>
                <span className={`shrink-0 whitespace-nowrap tabular-nums font-bold ${estilo.texto}`}>
                  {estilo.sinal}
                  {formatarValor(t.valor, { oculto }).replace(/^R\$\s?/, "")}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
