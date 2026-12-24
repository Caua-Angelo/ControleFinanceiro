import { dataComDiaDaSemana } from "../Utils/diasUteis";
import { formatarValor } from "../Utils/formatarValor";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { nomesDasCompras } from "../Utils/resumo";

export interface FaturaDoCartao {
  cartaoId: number;
  cartaoNome: string;
  total: number;
  quantidade: number;
  compras: Array<{ descricaoCompra: string }>;
  /** Dia em que a fatura é paga, "YYYY-MM-DD". */
  pagamento: string;
}

interface ResumoFaturaProps {
  /** Ex.: "jan/27" */
  mes: string;
  total: number;
  faturas: FaturaDoCartao[];
  carregando?: boolean;
  onParceladas: () => void;
  onVerFatura: () => void;
}

const PONTOS = ["bg-tinta", "bg-abismo", "bg-investimento", "bg-receita"];

/** Fatura do mês na coluna da Visão geral: total, total por cartão e os nomes das compras. */
export function ResumoFatura({ mes, total, faturas, carregando = false, onParceladas, onVerFatura }: ResumoFaturaProps) {
  const { oculto } = useValoresVisiveis();
  return (
    <section data-testid="resumo-fatura" className="rounded-2xl border border-borda bg-white p-4 shadow-lg shadow-abismo/25 sm:p-5">
      <div className="flex items-baseline justify-between gap-3 border-b border-borda pb-3">
        <h2 className="text-base font-bold text-abismo">
          <button type="button" onClick={onVerFatura} className="alvo-toque hover:text-tinta-escura hover:underline">
            Fatura de {mes}
          </button>
        </h2>
        <p data-testid="total-resumo-fatura" className="whitespace-nowrap tabular-nums text-xl font-bold text-despesa">
          {carregando ? "Carregando..." : formatarValor(total, { oculto })}
        </p>
      </div>

      {!carregando && faturas.length === 0 ? (
        <p className="py-3 text-sm text-texto-suave">Nenhuma compra nos cartões neste mês.</p>
      ) : (
        <ul className="divide-y divide-borda">
          {faturas.map((fatura, indice) => (
            <li key={fatura.cartaoId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <span className={`h-2 w-2 shrink-0 rounded-full ${PONTOS[indice % PONTOS.length]}`} aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block truncate text-abismo" title={fatura.cartaoNome}>
                    {fatura.cartaoNome} · {fatura.quantidade} {fatura.quantidade === 1 ? "compra" : "compras"}
                  </span>
                  <span className="block text-xs text-texto-suave">Pagar até {dataComDiaDaSemana(fatura.pagamento)}</span>
                </span>
              </span>
              <span className="shrink-0 whitespace-nowrap tabular-nums font-bold text-abismo">{formatarValor(fatura.total, { oculto })}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-borda pt-2.5 text-sm">
        <span className="min-w-0 truncate text-texto-suave">{nomesDasCompras(faturas)}</span>
        <button type="button" onClick={onParceladas} className="alvo-toque shrink-0 font-semibold text-tinta-escura hover:underline">
          Parceladas →
        </button>
      </div>
    </section>
  );
}
