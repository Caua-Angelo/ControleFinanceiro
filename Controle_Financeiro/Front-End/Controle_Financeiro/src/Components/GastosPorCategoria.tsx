import { useMemo, useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { formatarPercentual, formatarValor, PERCENTUAL_OCULTO } from "../Utils/formatarValor";
import { gastosPorCategoria } from "../Utils/gastosPorCategoria";
import { escreverPercentual, linhasDoOrcamento, type Despesa, type LinhaOrcamento, type ReceitaDosLimites } from "../Utils/orcamento";
import type { Orcamento } from "../Services/OrcamentoService";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { IconeCategoria } from "./IconeCategoria";
import { ModalGastosCategoria } from "./ModalGastosCategoria";
import { FalhaAoCarregar } from "./FalhaAoCarregar";
import { Informacao } from "./Informacao";
import { ListaVazia } from "./ListaVazia";

const CARREGANDO = "Carregando...";

const QUANTIDADE_INICIAL = 5;

interface GastosPorCategoriaProps {
  /** Mês do Período ("YYYY-MM") ou "todos". */
  mes: string;
  /** Despesas do mês, na mesma regra do total de Despesas. */
  despesas: Despesa[];
  carregando?: boolean;
  categorias: CategoriaResponse[];
  estadoDasCategorias: "carregando" | "pronto" | "falhou";
  limites?: Orcamento[];
  /** Verdadeiro quando os limites não carregaram: os gastos aparecem sem eles. */
  limitesFalharam?: boolean;
  /** Busca de novo as categorias e os limites, depois de uma falha. */
  onTentarDeNovo?: () => void;
  /** Receita usada nos limites em %; nula em "todos", que não tem limite. */
  receita?: ReceitaDosLimites | null;
}

const nomeCurto = (chave: string) => dayjs(`${chave}-01`).locale("pt-br").format("MMM");

/** Uma linha: quanto pode gastar e quanto falta ou passou. */
function TextoDoLimite({ linha: { limite, gasto, situacao, percentualDaReceita } }: { linha: LinhaOrcamento }) {
  const { oculto } = useValoresVisiveis();
  if (limite === null) {
    return (
      <span className="mt-1 block text-xs text-texto-suave">
        Limite de {oculto ? PERCENTUAL_OCULTO : escreverPercentual(percentualDaReceita ?? 0)} da receita. Adicione uma receita neste mês para calcular.
      </span>
    );
  }
  const passou = situacao === "passou";
  return (
    <span className="mt-1 flex flex-wrap justify-between gap-x-3 text-xs text-texto-suave tabular-nums">
      <span>Limite de {formatarValor(limite, { oculto })}</span>
      {!oculto && (
        <span className={passou ? "font-bold text-despesa" : situacao === "atencao" ? "text-aviso" : ""}>
          {passou ? `Passou ${formatarValor(gasto - limite)}` : `Restam ${formatarValor(limite - gasto)}`}
        </span>
      )}
    </span>
  );
}

/** Quantos % dos gastos do mês foram para cada categoria, na coluna da Visão geral. */
export function GastosPorCategoria({ mes, despesas, carregando = false, categorias, estadoDasCategorias, limites = [], limitesFalharam = false, onTentarDeNovo = () => {}, receita = null }: GastosPorCategoriaProps) {
  const { oculto } = useValoresVisiveis();
  const [mostrarTodas, setMostrarTodas] = useState(false);
  const [categoriaAberta, setCategoriaAberta] = useState<number | null>(null);

    const linhas = useMemo(() => (receita ? linhasDoOrcamento(limites, categorias, despesas, receita.valor) : []), [limites, categorias, despesas, receita]);
  // Categorias com limite e sem gasto ficam no fim, para o limite não sumir da tela.
  const gastos = useMemo(() => {
    const comGasto = gastosPorCategoria(despesas);
    const semGasto = linhas.filter((linha) => !comGasto.some((gasto) => gasto.categoriaId === linha.categoriaId));
    return [...comGasto, ...semGasto.map(({ categoriaId }) => ({ categoriaId, gasto: 0, percentual: 0 }))];
  }, [despesas, linhas]);
  const limiteDa = (id: number) => linhas.find((linha) => linha.categoriaId === id);
  // Quem passou do limite aparece mesmo fora das 5 maiores.
  const iniciais = gastos.filter(({ categoriaId }, i) => i < QUANTIDADE_INICIAL || limiteDa(categoriaId)?.situacao === "passou");
  const visiveis = mostrarTodas ? gastos : iniciais;
  const restantes = gastos.length - iniciais.length;
  // A barra inteira vale todos os gastos do mês. Limite maior que isso não cabe nela e fica sem risco.
  const total = gastos.reduce((soma, { gasto }) => soma + Math.round(gasto * 100), 0) / 100;
  const usaMesAnterior = receita?.doMesAnterior && linhas.some((linha) => linha.percentualDaReceita !== null);
  const nomeDa = (id: number) => categorias.find((categoria) => categoria.id === id)?.descricao ?? "Sem categoria";
  const textoDoPercentual = (percentual: number) => (percentual > 0 && percentual < 1 && !oculto ? "<1%" : formatarPercentual(percentual, { oculto }));
  const aberta = gastos.find((gasto) => gasto.categoriaId === categoriaAberta);

  const todosOsMeses = mes === "todos";
  const semCategorias = !carregando && estadoDasCategorias === "falhou";
  let aviso: string | null = null;
  if (carregando || estadoDasCategorias === "carregando") aviso = CARREGANDO;
  else if (gastos.length === 0) aviso = todosOsMeses ? "Nenhum gasto ainda" : "Nenhum gasto neste mês";

  return (
    <section data-testid="gastos-por-categoria">
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex items-center gap-1 text-texto-suave">
          <h2 className="text-texto text-lg font-bold">Gastos por categoria</h2>
          {!aviso && !semCategorias && !oculto && linhas.some(({ limite }) => limite !== null) && (
            <Informacao sobre="o risco nas barras">
              O risco na barra é o limite da categoria.
              {usaMesAnterior && ` Os limites em % usam a receita de ${nomeCurto(receita!.mes)}, porque a de ${nomeCurto(mes)} ainda é menor.`}
            </Informacao>
          )}
        </div>
        <span className="shrink-0 text-xs text-texto-suave">
          {todosOsMeses ? "todos os meses" : dayjs(`${mes}-01`).locale("pt-br").format("MMM/YY")}
        </span>
      </div>

      {semCategorias ? (
        <FalhaAoCarregar className="pt-3" mensagem="Não foi possível carregar as categorias." onTentar={onTentarDeNovo} />
      ) : aviso === CARREGANDO ? (
        <p className="pt-3 text-sm text-texto-suave">{aviso}</p>
      ) : aviso ? (
        <ListaVazia titulo={aviso} />
      ) : (
        <>
          <ul className="mt-1.5">
            {visiveis.map(({ categoriaId, gasto, percentual }) => {
              const linha = limiteDa(categoriaId);
              const limite = linha?.limite ?? null;
              // Sem gasto não há o que abrir.
              const Linha = gasto > 0 ? "button" : "div";
              return (
              <li key={categoriaId} className="text-sm">
                <Linha
                  {...(gasto > 0 && { type: "button", "aria-haspopup": "dialog", title: `Ver os gastos em ${nomeDa(categoriaId)}`, onClick: () => setCategoriaAberta(categoriaId) })}
                  className={`-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 py-1.5 text-left ${gasto > 0 ? "transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta" : ""}`}
                >
                  <span className="flex size-6 shrink-0 items-center justify-center text-texto">
                    <IconeCategoria nome={nomeDa(categoriaId)} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 text-texto wrap-break-word">{nomeDa(categoriaId)}</span>
                      <span className="flex shrink-0 items-baseline gap-2 whitespace-nowrap tabular-nums">
                        <span className="text-xs text-texto-suave">{formatarValor(gasto, { oculto })}</span>
                        <strong className="min-w-9 text-right text-texto">{textoDoPercentual(percentual)}</strong>
                      </span>
                    </span>
                    <span className="relative mt-1.5 block h-3" aria-hidden="true">
                      <span className="block h-full overflow-hidden rounded-full bg-trilho">
                        {!oculto && (
                          <span
                            data-testid="barra-categoria"
                            className={`block h-full rounded-full ${linha?.situacao === "passou" ? "bg-barra-despesa" : "bg-barra-tinta"}`}
                            style={{ width: `${percentual}%` }}
                          />
                        )}
                      </span>
                      {!oculto && limite !== null && limite <= total && (
                        <span
                          data-testid="risco-categoria"
                          className="absolute -inset-y-1 w-[3px] -translate-x-1/2 rounded-full bg-texto ring-2 ring-superficie"
                          style={{ left: `${Math.min((limite / total) * 100, 99.5)}%` }}
                        />
                      )}
                    </span>
                    {linha && <TextoDoLimite linha={linha} />}
                  </span>
                </Linha>
              </li>
              );
            })}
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
          {limitesFalharam && !todosOsMeses && <FalhaAoCarregar className="mt-3" mensagem="Não foi possível carregar os limites." onTentar={onTentarDeNovo} />}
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
