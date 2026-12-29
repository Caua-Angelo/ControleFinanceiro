import { createPortal } from "react-dom";
import dayjs from "dayjs";

import { formatarValor } from "../Utils/formatarValor";
import type { Despesa } from "../Utils/orcamento";
import { usePainelModal } from "../Utils/usePainelModal";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { IconeCategoria } from "./IconeCategoria";
import { ValorAnimado } from "./ValorAnimado";

interface ModalGastosCategoriaProps {
  categoria: string;
  /** Ex.: "Dezembro de 2026" */
  periodo: string;
  total: number;
  /** Parte do total de despesas, já formatada. */
  percentual: string;
  gastos: Despesa[];
  onFechar: () => void;
}

function detalhe({ data, cartao, parcela }: Despesa): string {
  const dia = data ? dayjs(data).format("DD/MM/YY") : null;
  const partes = parcela ? [`Parcela ${parcela.numero} de ${parcela.quantidade}`, dia && `vence ${dia}`, cartao] : [dia, cartao];
  return partes.filter(Boolean).join(" · ");
}

/** Os gastos que formam o valor de uma categoria no card "Gastos por categoria". */
export function ModalGastosCategoria({ categoria, periodo, total, percentual, gastos, onFechar }: ModalGastosCategoriaProps) {
  const { oculto } = useValoresVisiveis();
  const { painelRef, fecharRef } = usePainelModal(onFechar);
  // A devolução não aparece como item: o total da categoria já vem com ela descontada.
  const compras = gastos.filter((gasto) => !gasto.devolucao);
  const ordenados = [...compras].sort((a, b) => b.valor - a.valor || (b.data ?? "").localeCompare(a.data ?? ""));

  return createPortal(
    <div
      data-testid="fundo-modal-gastos"
      className="fixed inset-0 z-1000 flex items-center justify-center bg-abismo/55 p-3 backdrop-blur-sm sm:p-6"
    >
      <div
        ref={painelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-gastos-categoria"
        className="relative flex max-h-full w-full max-w-lg flex-col rounded-2xl bg-superficie p-5 shadow-2xl sm:p-6"
      >
        <button
          ref={fecharRef}
          type="button"
          aria-label="Fechar gastos da categoria"
          onClick={onFechar}
          className="alvo-toque absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="flex items-center gap-3 pr-10">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-espuma text-texto">
            <IconeCategoria nome={categoria} className="size-6" />
          </span>
          <div className="min-w-0">
            <h2 id="titulo-gastos-categoria" className="titulo-degrade text-xl font-bold tracking-tight wrap-break-word">
              {categoria}
            </h2>
            <p className="text-sm text-texto-suave">{periodo}</p>
          </div>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-3 border-b border-borda pb-3">
          <span className="text-sm text-texto-suave">
            {compras.length} {compras.length === 1 ? "gasto" : "gastos"} · {percentual} do total
          </span>
          <strong data-testid="total-gastos-categoria" className="whitespace-nowrap text-xl tabular-nums text-despesa">
            <ValorAnimado valor={total} oculto={oculto} />
          </strong>
        </div>

        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- sem nada focável dentro, é o que deixa rolar a lista pelo teclado. */}
        <ul tabIndex={0} aria-label={`Gastos em ${categoria}`} className="-mx-1 min-h-0 divide-y divide-borda overflow-y-auto px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta/30">
          {ordenados.map((gasto) => (
            <li key={gasto.chave} className="flex items-center justify-between gap-4 py-3 text-sm">
              <span className="min-w-0">
                <span className="block text-texto wrap-break-word">{gasto.descricao}</span>
                <span className="block text-xs text-texto-suave">{detalhe(gasto)}</span>
              </span>
              <span className="shrink-0 whitespace-nowrap font-bold tabular-nums text-texto">{formatarValor(gasto.valor, { oculto })}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>,
    document.body,
  );
}
