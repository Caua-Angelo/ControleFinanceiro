import { useMemo, useState, type ReactNode } from "react";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import {
  agruparPorDia,
  etiquetasDoDia,
  filtrarLancamentos,
  semanasDoMes,
  valorCurto,
  type FiltroCalendario,
  type LancamentoDoDia,
  type TipoEtiqueta,
} from "../Utils/calendario";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

interface CalendarioMesProps {
  /** Mês no formato YYYY-MM. */
  mes: string;
  lancamentos: LancamentoDoDia[];
  /** Hoje, "YYYY-MM-DD". */
  hoje: string;
  /** No celular o calendário vira uma lista por dia, só com os dias que têm lançamento. */
  modoLista?: boolean;
  /** Botão mostrado ao lado do título. */
  acao?: ReactNode;
}

const DIAS_DA_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const FILTROS: Array<{ id: FiltroCalendario; rotulo: string }> = [
  { id: "todos", rotulo: "Todos" },
  { id: "entrada", rotulo: "Entradas" },
  { id: "saida", rotulo: "Saídas" },
  { id: "investimento", rotulo: "Investimentos" },
  { id: "cartao", rotulo: "Cartão" },
];

const ESTILO_DA_ETIQUETA: Record<TipoEtiqueta, { rotulo: string; etiqueta: string; texto: string; ponto: string }> = {
  entrada: { rotulo: "Entrada", etiqueta: "bg-receita/12 text-receita", texto: "text-receita", ponto: "bg-receita" },
  saida: { rotulo: "Saída", etiqueta: "bg-despesa/12 text-despesa", texto: "text-despesa", ponto: "bg-despesa" },
  investimento: { rotulo: "Investimento", etiqueta: "bg-investimento/12 text-investimento", texto: "text-investimento", ponto: "bg-investimento" },
  cartao: { rotulo: "Cartão", etiqueta: "bg-tinta/12 text-tinta-escura", texto: "text-tinta-escura", ponto: "bg-tinta" },
};

function descreverQuantidade(quantidade: number) {
  return `${quantidade} ${quantidade === 1 ? "lançamento" : "lançamentos"}`;
}

function Etiqueta({ item }: { item: LancamentoDoDia }) {
  const estilo = ESTILO_DA_ETIQUETA[item.tipo];
  const { oculto } = useValoresVisiveis();
  return (
    <span data-tipo={item.tipo} className={`block min-w-0 rounded-md px-1.5 py-1 text-left text-[11px] leading-tight font-semibold ${estilo.etiqueta}`}>
      <span className="block truncate text-abismo">{item.descricao}</span>
      <span className="block whitespace-nowrap tabular-nums font-bold">{valorCurto(item, { oculto })}</span>
    </span>
  );
}

function LinhaLancamento({ item }: { item: LancamentoDoDia }) {
  const estilo = ESTILO_DA_ETIQUETA[item.tipo];
  const { oculto } = useValoresVisiveis();
  return (
    <li data-tipo={item.tipo} className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="flex min-w-0 items-center gap-2">
        <span className={`h-2 w-2 shrink-0 rounded-full ${estilo.ponto}`} aria-hidden="true" />
        <span className="truncate text-abismo">{item.descricao}</span>
        <span className={`shrink-0 text-xs font-medium ${estilo.texto}`}>{estilo.rotulo}</span>
      </span>
      <span className={`shrink-0 whitespace-nowrap tabular-nums font-bold ${estilo.texto}`}>{valorCurto(item, { oculto })}</span>
    </li>
  );
}

export function CalendarioMes({ mes, lancamentos, hoje, modoLista = false, acao }: CalendarioMesProps) {
  const [filtro, setFiltro] = useState<FiltroCalendario>("todos");
  const [diaSelecionado, setDiaSelecionado] = useState<string | null>(() => (hoje.startsWith(mes) ? hoje : null));

  const semanas = useMemo(() => semanasDoMes(mes), [mes]);
  const porDia = useMemo(() => agruparPorDia(filtrarLancamentos(lancamentos, filtro)), [lancamentos, filtro]);

  const dataExtensa = (data: string) => dayjs(data).locale("pt-br").format("D [de] MMMM");
  const lancamentosDoSelecionado = diaSelecionado ? porDia.get(diaSelecionado) ?? [] : [];

  const chips = (
    <div role="group" aria-label="Filtrar calendário" className="flex flex-wrap gap-x-1.5 gap-y-3 sm:gap-y-1.5">
      {FILTROS.map((opcao) => (
        <button
          key={opcao.id}
          type="button"
          aria-pressed={filtro === opcao.id}
          onClick={() => setFiltro(opcao.id)}
          className={`alvo-toque rounded-full px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30 sm:text-sm ${
            filtro === opcao.id ? "bg-abismo text-white" : "bg-espuma text-abismo hover:bg-borda/60"
          }`}
        >
          {opcao.rotulo}
        </button>
      ))}
    </div>
  );

  const cabecalho = (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div className="flex w-full items-end justify-between gap-3 sm:w-auto sm:justify-start sm:gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-tinta">Seu mês, dia a dia</p>
          <h2 className="text-lg font-bold tracking-tight text-abismo sm:text-xl">Calendário de lançamentos</h2>
        </div>
        {acao}
      </div>
      {chips}
    </div>
  );

  if (modoLista) {
    const dias = [...porDia.keys()].sort();
    return (
      <section data-testid="calendario-lista" className="rounded-2xl border border-borda bg-white p-4 shadow-lg shadow-abismo/25">
        {cabecalho}
        {dias.length === 0 ? (
          <p className="rounded-lg border border-dashed border-borda px-4 py-6 text-center text-sm text-texto-suave">Nenhum lançamento neste mês.</p>
        ) : (
          <ol className="space-y-3">
            {dias.map((data) => (
              <li key={data} data-testid="dia-lista" className={`rounded-xl border p-3 ${data === hoje ? "border-tinta" : "border-borda"}`}>
                <h3 className="flex items-center gap-2 text-sm font-bold capitalize text-abismo">
                  {dayjs(data).locale("pt-br").format("ddd, DD/MM")}
                  {data === hoje && <span className="rounded-full bg-tinta px-2 py-0.5 text-[10px] font-bold uppercase text-white">Hoje</span>}
                </h3>
                <ul className="divide-y divide-borda">
                  {porDia.get(data)!.map((item) => (
                    <LinhaLancamento key={item.chave} item={item} />
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
      </section>
    );
  }

  return (
    <section data-testid="calendario" className="rounded-2xl border border-borda bg-white p-4 shadow-lg shadow-abismo/25 sm:p-6">
      {cabecalho}
      <div role="table" aria-label={`Calendário de ${dayjs(`${mes}-01`).locale("pt-br").format("MMMM [de] YYYY")}`}>
        <div role="row" className="grid grid-cols-7 gap-1.5 pb-2">
          {DIAS_DA_SEMANA.map((dia) => (
            <span key={dia} role="columnheader" className="px-2 text-[11px] font-bold uppercase tracking-widest text-texto-suave">
              {dia}
            </span>
          ))}
        </div>
        <div className="space-y-1.5">
          {semanas.map((semana, indiceSemana) => (
            <div key={indiceSemana} role="row" data-testid="semana" className="grid grid-cols-7 gap-1.5">
              {semana.map((data, indiceDia) => {
                if (!data) return <span key={`vazio-${indiceDia}`} role="cell" aria-hidden="true" data-testid="dia-vazio" className="min-h-24" />;

                const doDia = porDia.get(data) ?? [];
                const { visiveis, restantes } = etiquetasDoDia(doDia);
                const ehHoje = data === hoje;
                const selecionado = data === diaSelecionado;
                const numero = Number(data.slice(8));

                return (
                  <div key={data} role="cell">
                    <button
                      type="button"
                      data-testid="dia"
                      data-data={data}
                      aria-pressed={selecionado}
                      aria-current={ehHoje ? "date" : undefined}
                      aria-label={`${dataExtensa(data)}${ehHoje ? ", hoje" : ""}: ${doDia.length === 0 ? "sem lançamentos" : descreverQuantidade(doDia.length)}`}
                      onClick={() => setDiaSelecionado(data)}
                      className={`flex h-full min-h-24 w-full flex-col gap-1 rounded-xl p-1.5 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30 xl:min-h-28 xl:p-2 ${
                        selecionado ? "border-2 border-tinta bg-white" : "border-2 border-transparent bg-espuma hover:border-borda"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          ehHoje ? "bg-tinta text-white" : doDia.length > 0 ? "text-abismo" : "text-texto-suave"
                        }`}
                      >
                        {numero}
                      </span>
                      {visiveis.map((item) => (
                        <Etiqueta key={item.chave} item={item} />
                      ))}
                      {restantes > 0 && <span className="px-1 text-[11px] font-bold text-texto-suave">+{restantes}</span>}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {diaSelecionado && (
        <div data-testid="lista-do-dia" className="mt-4 rounded-xl border border-borda p-3">
          <h3 className="text-sm font-bold text-abismo">Lançamentos de {dataExtensa(diaSelecionado)}</h3>
          {lancamentosDoSelecionado.length === 0 ? (
            <p className="mt-1 text-sm text-texto-suave">Nenhum lançamento neste dia.</p>
          ) : (
            <ul className="divide-y divide-borda">
              {lancamentosDoSelecionado.map((item) => (
                <LinhaLancamento key={item.chave} item={item} />
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
