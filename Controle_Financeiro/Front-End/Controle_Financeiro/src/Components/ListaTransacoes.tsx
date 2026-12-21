import dayjs from "dayjs";

import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { grupoDoLancamento, type GrupoLancamento } from "../theme/coresDoTipo";
import { formatarValor } from "../Utils/formatarValor";

// Cor, rótulo e sinal de cada tipo de lançamento.
const estilosDoLancamento: Record<GrupoLancamento, { rotulo: string; simbolo: string; sinal: string; texto: string; icone: string }> = {
  receita: { rotulo: "Entrada", simbolo: "↙", sinal: "+", texto: "text-receita", icone: "bg-receita/10 text-receita" },
  despesa: { rotulo: "Saída", simbolo: "↗", sinal: "−", texto: "text-despesa", icone: "bg-despesa/10 text-despesa" },
  investimento: { rotulo: "Investimento", simbolo: "◇", sinal: "−", texto: "text-investimento", icone: "bg-investimento/10 text-investimento" },
};

interface ListaTransacoesProps {
  transacoes: TransacaoResponse[];
  loading: boolean;
  animando?: boolean;
  filtrosAtivos: boolean;
  limparFiltros: () => void;
}

/** Lista de transações (mais recente primeiro), com destaque para a de maior valor. */
export function ListaTransacoes({ transacoes, loading, animando = false, filtrosAtivos, limparFiltros }: ListaTransacoesProps) {
  const ultimasTransacoes = [...transacoes].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

  const maiorTransacaoId =
    ultimasTransacoes.length === 0 ? null : ultimasTransacoes.reduce((maior, atual) => (Math.abs(atual.valor) > Math.abs(maior.valor) ? atual : maior)).id;

  return (
    <div data-testid="lista-transacoes">
      {loading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex animate-pulse items-center gap-3 rounded-lg border border-borda p-3">
              <div className="h-9 w-9 shrink-0 rounded-lg bg-borda/30" />

              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-1/2 rounded bg-borda/30" />
                <div className="h-3 w-1/4 rounded bg-espuma" />
              </div>

              <div className="h-4 w-20 rounded bg-borda/30" />
            </div>
          ))}
        </div>
      ) : ultimasTransacoes.length === 0 ? (
        <div className="rounded-lg border border-dashed border-borda bg-espuma/30 px-4 py-6 text-center">
          <p className="font-semibold text-abismo">Nenhuma transação encontrada</p>

          <p className="mt-1 text-sm text-texto-suave">Não encontramos lançamentos para os filtros selecionados.</p>

          {filtrosAtivos && (
            <button
              onClick={limparFiltros}
              className="mt-3 rounded-lg px-3 py-1.5 text-sm font-bold text-abismo transition hover:bg-espuma"
            >
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <div className={`space-y-2 transition-all duration-200 ${animando ? "translate-y-1 opacity-60" : "opacity-100"}`}>
          {ultimasTransacoes.map((t) => {
            const estilo = estilosDoLancamento[grupoDoLancamento(t.tipo, t.finalidadeCategoria)];
            const isMaiorTransacao = t.id === maiorTransacaoId;

            return (
              <article
                key={t.id}
                className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition duration-200 hover:shadow-sm ${
                  isMaiorTransacao
                    ? "border-tinta/40 bg-espuma hover:border-tinta"
                    : "border-transparent bg-espuma hover:border-borda"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg font-bold ${
                      estilo.icone
                    }`}
                    aria-label={estilo.rotulo}
                  >
                    {estilo.simbolo}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-abismo">{t.descricao}</p>

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-texto-suave">
                      <span>{dayjs(t.data).isValid() ? dayjs(t.data).format("DD/MM/YYYY") : t.data}</span>

                      <span className="h-1 w-1 rounded-full bg-borda" />

                      <span className={`font-medium ${estilo.texto}`}>{estilo.rotulo}</span>

                      {isMaiorTransacao && (
                        <span className="rounded bg-borda/25 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-abismo">
                          Maior valor
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <p className={`shrink-0 text-base font-bold tracking-tight ${estilo.texto}`}>
                  {estilo.sinal} {formatarValor(t.valor)}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
