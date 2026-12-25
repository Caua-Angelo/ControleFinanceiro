import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { consultarCategoria } from "../Services/CategoriaService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { formatarPercentual, formatarValor } from "../Utils/formatarValor";
import { gastosPorCategoria } from "../Utils/gastosPorCategoria";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

const QUANTIDADE_INICIAL = 5;

interface GastosPorCategoriaProps {
  /** Mês do Período ("YYYY-MM") ou "todos". */
  mes: string;
  /** Despesas do mês, na mesma regra do total de Despesas. */
  despesas: Array<{ categoriaId: number; valor: number }>;
  carregando?: boolean;
}

/** Quantos % dos gastos do mês foram para cada categoria, na coluna da Visão geral. */
export function GastosPorCategoria({ mes, despesas, carregando = false }: GastosPorCategoriaProps) {
  const { oculto } = useValoresVisiveis();
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "falhou">("carregando");
  const [mostrarTodas, setMostrarTodas] = useState(false);

  useEffect(() => {
    let cancelado = false;
    consultarCategoria()
      .then((dados) => {
        if (cancelado) return;
        setCategorias(dados);
        setEstado("pronto");
      })
      .catch((error) => {
        if (cancelado) return;
        console.error(error);
        setEstado("falhou");
      });
    return () => {
      cancelado = true;
    };
  }, []);

  const gastos = useMemo(() => gastosPorCategoria(despesas), [despesas]);
  const visiveis = mostrarTodas ? gastos : gastos.slice(0, QUANTIDADE_INICIAL);
  const restantes = gastos.length - QUANTIDADE_INICIAL;
  const nomeDa = (id: number) => categorias.find((categoria) => categoria.id === id)?.descricao ?? "Sem categoria";

  const todosOsMeses = mes === "todos";
  let aviso: string | null = null;
  if (carregando || estado === "carregando") aviso = "Carregando...";
  else if (estado === "falhou") aviso = "Não foi possível carregar as categorias.";
  else if (gastos.length === 0) aviso = todosOsMeses ? "Nenhum gasto lançado." : "Nenhum gasto neste mês.";

  return (
    <section data-testid="gastos-por-categoria" className="rounded-2xl border border-borda bg-white p-4 shadow-lg shadow-abismo/25 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-bold text-abismo">Gastos por categoria</h2>
        <span className="shrink-0 text-xs text-texto-suave">
          {todosOsMeses ? "todos os meses" : dayjs(`${mes}-01`).locale("pt-br").format("MMM/YY")}
        </span>
      </div>

      {aviso ? (
        <p className="pt-3 text-sm text-texto-suave">{aviso}</p>
      ) : (
        <>
          <ul className="mt-3 space-y-3">
            {visiveis.map(({ categoriaId, gasto, percentual }) => (
              <li key={categoriaId} className="text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 text-abismo wrap-break-word">{nomeDa(categoriaId)}</span>
                  <span className="flex shrink-0 items-baseline gap-2 whitespace-nowrap tabular-nums">
                    <span className="text-xs text-texto-suave">{formatarValor(gasto, { oculto })}</span>
                    <strong className="min-w-9 text-right text-abismo">
                      {percentual < 1 && !oculto ? "<1%" : formatarPercentual(percentual, { oculto })}
                    </strong>
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-r bg-borda/60" aria-hidden="true">
                  {!oculto && <div data-testid="barra-categoria" className="h-full rounded-r bg-tinta" style={{ width: `${percentual}%` }} />}
                </div>
              </li>
            ))}
          </ul>
          {restantes > 0 && (
            <button
              type="button"
              aria-expanded={mostrarTodas}
              onClick={() => setMostrarTodas((atual) => !atual)}
              className="alvo-toque mt-3 text-sm font-semibold text-tinta-escura hover:underline"
            >
              {mostrarTodas ? "Mostrar menos" : `Ver mais ${restantes} ${restantes === 1 ? "categoria" : "categorias"}`}
            </button>
          )}
        </>
      )}
    </section>
  );
}
