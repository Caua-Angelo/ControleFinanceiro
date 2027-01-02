import { createPortal } from "react-dom";
import dayjs from "dayjs";

import { formatarValor } from "../Utils/formatarValor";
import type { Despesa } from "../Utils/orcamento";
import { usePainelModal } from "../Utils/usePainelModal";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { IconeCategoria } from "./IconeCategoria";
import { ValorAnimado } from "./ValorAnimado";
import { FUNDO_DA_JANELA, BotaoFechar } from "./Janela";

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
  const dia = data ? dayjs(data).format("DD/MM/YYYY") : null;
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
      className={`${FUNDO_DA_JANELA} items-center p-3 sm:p-5`}
    >
      <div
        ref={painelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-gastos-categoria"
        className="relative flex max-h-full w-full max-w-lg flex-col rounded-2xl bg-superficie p-5 shadow-2xl sm:p-7"
      >
        <BotaoFechar botaoRef={fecharRef} rotulo="Fechar gastos da categoria" onFechar={onFechar} />

        <div className="flex items-center gap-3 pr-10">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-espuma text-texto">
            <IconeCategoria nome={categoria} className="size-6" />
          </span>
          <div className="min-w-0">
            <h2 id="titulo-gastos-categoria" className="text-texto text-2xl font-bold tracking-tight wrap-break-word">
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
        <ul tabIndex={0} aria-label={`Gastos em ${categoria}`} className="-mx-1 min-h-0 divide-y divide-borda overflow-y-auto px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta">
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
