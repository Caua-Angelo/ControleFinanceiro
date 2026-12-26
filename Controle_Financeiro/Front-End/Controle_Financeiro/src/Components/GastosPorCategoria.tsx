import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { consultarCategoria } from "../Services/CategoriaService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { formatarPercentual, formatarValor } from "../Utils/formatarValor";
import { gastosPorCategoria } from "../Utils/gastosPorCategoria";
import type { Despesa } from "../Utils/orcamento";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { ModalGastosCategoria } from "./ModalGastosCategoria";

const QUANTIDADE_INICIAL = 5;

interface GastosPorCategoriaProps {
  /** Mês do Período ("YYYY-MM") ou "todos". */
  mes: string;
  /** Despesas do mês, na mesma regra do total de Despesas. */
  despesas: Despesa[];
  carregando?: boolean;
}

/** Quantos % dos gastos do mês foram para cada categoria, na coluna da Visão geral. */
export function GastosPorCategoria({ mes, despesas, carregando = false }: GastosPorCategoriaProps) {
  const { oculto } = useValoresVisiveis();
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "falhou">("carregando");
  const [mostrarTodas, setMostrarTodas] = useState(false);
  const [categoriaAberta, setCategoriaAberta] = useState<number | null>(null);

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
  const textoDoPercentual = (percentual: number) => (percentual < 1 && !oculto ? "<1%" : formatarPercentual(percentual, { oculto }));
  const aberta = gastos.find((gasto) => gasto.categoriaId === categoriaAberta);

  const todosOsMeses = mes === "todos";
  let aviso: string | null = null;
  if (carregando || estado === "carregando") aviso = "Carregando...";
  else if (estado === "falhou") aviso = "Não foi possível carregar as categorias.";
  else if (gastos.length === 0) aviso = todosOsMeses ? "Nenhum gasto lançado." : "Nenhum gasto neste mês.";

  return (
    <section data-testid="gastos-por-categoria" className="rounded-2xl border border-borda bg-superficie p-4 shadow-lg shadow-abismo/25 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="titulo-degrade text-base font-bold">Gastos por categoria</h2>
        <span className="shrink-0 text-xs text-texto-suave">
          {todosOsMeses ? "todos os meses" : dayjs(`${mes}-01`).locale("pt-br").format("MMM/YY")}
        </span>
      </div>

      {aviso ? (
        <p className="pt-3 text-sm text-texto-suave">{aviso}</p>
      ) : (
        <>
          <ul className="mt-1.5">
            {visiveis.map(({ categoriaId, gasto, percentual }) => (
              <li key={categoriaId} className="text-sm">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  title={`Ver os gastos em ${nomeDa(categoriaId)}`}
                  onClick={() => setCategoriaAberta(categoriaId)}
                  className="-mx-2 block w-[calc(100%+1rem)] rounded-lg px-2 py-1.5 text-left transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 text-texto wrap-break-word">{nomeDa(categoriaId)}</span>
                    <span className="flex shrink-0 items-baseline gap-2 whitespace-nowrap tabular-nums">
                      <span className="text-xs text-texto-suave">{formatarValor(gasto, { oculto })}</span>
                      <strong className="min-w-9 text-right text-texto">{textoDoPercentual(percentual)}</strong>
                    </span>
                  </span>
                  <span className="mt-1 block h-2 overflow-hidden rounded-r bg-borda/60" aria-hidden="true">
                    {!oculto && <span data-testid="barra-categoria" className="block h-full rounded-r bg-tinta" style={{ width: `${percentual}%` }} />}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {restantes > 0 && (
            <button
              type="button"
              aria-expanded={mostrarTodas}
              onClick={() => setMostrarTodas((atual) => !atual)}
              className="alvo-toque min-h-6 mt-1.5 text-sm font-semibold text-tinta-escura hover:underline"
            >
              {mostrarTodas ? "Mostrar menos" : `Ver mais ${restantes} ${restantes === 1 ? "categoria" : "categorias"}`}
            </button>
          )}
        </>
      )}

      {aberta && (
        <ModalGastosCategoria
          categoria={nomeDa(aberta.categoriaId)}
          periodo={todosOsMeses ? "Todos os meses" : dayjs(`${mes}-01`).locale("pt-br").format("MMMM [de] YYYY").replace(/^./, (letra) => letra.toUpperCase())}
          total={aberta.gasto}
          percentual={textoDoPercentual(aberta.percentual)}
          gastos={despesas.filter((despesa) => despesa.categoriaId === aberta.categoriaId)}
          onFechar={() => setCategoriaAberta(null)}
        />
      )}
    </section>
  );
}
