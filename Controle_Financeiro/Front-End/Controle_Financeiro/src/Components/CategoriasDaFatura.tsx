import { useState } from "react";

import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { semCredito, type CompraDaFatura } from "../Utils/fatura";
import { formatarPercentual, formatarValor } from "../Utils/formatarValor";
import { gastosPorCategoria } from "../Utils/gastosPorCategoria";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { IconeCategoria } from "./IconeCategoria";
import { Informacao } from "./Informacao";
import { opcaoEmCaixa } from "./pecas";

const QUANTIDADE_INICIAL = 5;

interface CategoriasDaFaturaProps {
  /** Compras da fatura do cartão escolhido. */
  compras: CompraDaFatura[];
  categorias: CategoriaResponse[];
  escolhida: number | null;
  onEscolher: (categoriaId: number | null) => void;
}

/** Quanto da fatura foi para cada categoria. Escolher uma acende as compras dela no extrato. */
export function CategoriasDaFatura({ compras, categorias, escolhida, onEscolher }: CategoriasDaFaturaProps) {
  const { oculto } = useValoresVisiveis();
  const [mostrarTodas, setMostrarTodas] = useState(false);

  const daFatura = semCredito(compras);
  const gastos = gastosPorCategoria(daFatura);
  if (gastos.length === 0 || categorias.length === 0) return null;

  const visiveis = mostrarTodas ? gastos : gastos.slice(0, QUANTIDADE_INICIAL);
  const restantes = gastos.length - QUANTIDADE_INICIAL;

  return (
    <div className="border-t border-borda pt-4">
      <div className="flex items-center gap-1 text-texto-suave mb-2">
        <h3 id="titulo-categorias-fatura" className="text-sm font-bold text-texto">Gastos por categoria nesta fatura</h3>
        <Informacao sobre="os gastos por categoria">Toque numa categoria para destacar as compras dela.</Informacao>
      </div>

      <ul aria-labelledby="titulo-categorias-fatura" className="space-y-2">
        {visiveis.map(({ categoriaId, gasto, percentual }) => {
          const acesa = categoriaId === escolhida;
          const nome = categorias.find((categoria) => categoria.id === categoriaId)?.descricao ?? "Sem categoria";
          const quantidade = daFatura.filter((compra) => compra.categoriaId === categoriaId && !compra.devolucao).length;
          const parte = percentual < 1 && !oculto ? "<1%" : formatarPercentual(percentual, { oculto });

          return (
            <li key={categoriaId}>
              <button
                type="button"
                aria-pressed={acesa}
                onClick={() => onEscolher(acesa ? null : categoriaId)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta ${
                  acesa ? opcaoEmCaixa(true) : "border-transparent bg-espuma hover:border-borda"
                }`}
              >
                <span className={acesa ? "text-tinta" : "text-texto-suave"}>
                  <IconeCategoria nome={nome} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-texto wrap-break-word">{nome}</span>
                  <span className="block text-xs text-texto-suave">
                    {quantidade} {quantidade === 1 ? "compra" : "compras"} · {parte} da fatura
                  </span>
                </span>
                <span className="shrink-0 text-sm font-bold tabular-nums text-texto">{formatarValor(gasto, { oculto })}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {restantes > 0 && (
        <button
          type="button"
          aria-expanded={mostrarTodas}
          onClick={() => setMostrarTodas((atual) => !atual)}
          className="alvo-toque mt-2 min-h-6 text-sm font-semibold text-tinta-escura hover:underline"
        >
          {mostrarTodas ? "Mostrar menos" : `Ver mais ${restantes} ${restantes === 1 ? "categoria" : "categorias"}`}
        </button>
      )}
    </div>
  );
}
