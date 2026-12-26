import { useMemo, useRef, useState } from "react";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { useCores } from "../theme/useCores";
import { sobraDoMes } from "../Utils/barraReceita";
import { formatarPercentual, formatarValor } from "../Utils/formatarValor";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import ActivityRibbon from "./reactBits/ActivityRibbon";

export interface MesDaMiniEvolucao {
  /** YYYY-MM */
  chave: string;
  receita: number;
  /** Parte da receita gasta com despesas (vermelho). */
  gasto: number;
  /** O que sobrou da receita (verde). */
  sobra: number;
  investimento: number;
}

interface MiniEvolucaoProps {
  dados: MesDaMiniEvolucao[];
  selecionado: string;
  periodo: 3 | 6 | 12;
  onPeriodo: (periodo: 3 | 6 | 12) => void;
  onEscolher: (chave: string) => void;
  mesDisponivel: (chave: string) => boolean;
  /** Abre o gráfico de evolução expandido num modal. */
  onExpandir?: () => void;
}

/** Card "Evolução" da Visão geral: a linha dos gastos por mês e, embaixo, os outros números do mês marcado. */
export function MiniEvolucao({ dados, selecionado, periodo, onPeriodo, onEscolher, mesDisponivel, onExpandir }: MiniEvolucaoProps) {
  const { oculto } = useValoresVisiveis();
  const { letras } = useCores();
  // Mês marcado enquanto a pessoa passa o mouse ou arrasta; só vira o Período ao soltar.
  const [marcado, setMarcado] = useState<string | null>(null);
  const ultimoMarcado = useRef<string | null>(null);

  const mesAtual = dayjs().format("YYYY-MM");
  const limite = selecionado > mesAtual ? selecionado : mesAtual;
  const meses = dados.filter((mes) => mes.chave <= limite && (mes.chave <= mesAtual || mesDisponivel(mes.chave)));
  const chaves = meses.map((mes) => `${mes.chave}:${mes.gasto}`).join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps -- as chaves já dizem se os meses mudaram
  const pontos = useMemo(() => meses.map((mes) => ({ label: dayjs(`${mes.chave}-01`).locale("pt-br").format("MMM/YY"), value: mes.gasto })), [chaves]);

  const posicao = (chave: string | null) => meses.findIndex((mes) => mes.chave === chave);
  const indice = [posicao(marcado), posicao(selecionado), meses.length - 1].find((i) => i >= 0);
  const mes = indice === undefined ? undefined : meses[indice];
  const sobrou = mes ? sobraDoMes(mes.receita, mes.gasto, mes.investimento) : 0;
  const percentual = mes && mes.receita > 0 ? (mes.gasto / mes.receita) * 100 : null;

  function marcar(chave: string | null) {
    ultimoMarcado.current = chave;
    setMarcado(chave);
  }

  function escolher() {
    const chave = ultimoMarcado.current;
    if (chave && chave !== selecionado && mesDisponivel(chave)) onEscolher(chave);
    marcar(null);
  }

  return (
    <section data-testid="mini-evolucao" className="relative rounded-2xl border border-borda bg-superficie p-4 shadow-lg shadow-abismo/25 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="titulo-degrade whitespace-nowrap text-[15px] font-bold sm:text-base">Evolução · {periodo} meses</h2>
        <div className="flex items-center gap-1">
          <div className="flex gap-1 text-xs font-bold" role="group" aria-label="Período do mini gráfico">
            {([3, 6, 12] as const).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={periodo === p}
                onClick={() => onPeriodo(p)}
                className={`alvo-toque rounded-md px-1 py-1 transition sm:px-1.5 ${periodo === p ? "bg-tinta/10 text-tinta-escura underline" : "text-texto-suave hover:text-texto"}`}
              >
                {p}m
              </button>
            ))}
          </div>
          {onExpandir && (
            <button
              type="button"
              aria-label="Expandir gráfico de evolução"
              title="Expandir gráfico de evolução"
              onClick={onExpandir}
              className="alvo-toque flex h-7 w-7 sm:ml-1 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {mes && (
        <>
          <div role="presentation" onPointerUp={escolher} onPointerCancel={() => marcar(null)} onPointerLeave={() => marcar(null)} onKeyDown={escolher}>
            <ActivityRibbon
              label={`Gastos de ${dayjs(`${mes.chave}-01`).locale("pt-br").format("MMMM [de] YYYY")}`}
              unit=""
              data={pontos}
              index={indice}
              onIndexChange={(i) => marcar(meses[i].chave)}
              formatValue={(valor) => formatarValor(valor, { oculto })}
              color={letras.despesa}
              width={600}
              showGrid={false}
              showDelta={false}
              showRange={false}
              className="[--ac-base:var(--color-superficie)]! p-0! shadow-none! [&_[data-measure]]:text-[26px] [&_[data-stamp]]:hidden"
            />
            <NomesDosMeses chaves={meses.map(({ chave }) => chave)} marcado={mes.chave} />
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-borda pt-3 text-xs text-texto-suave">
            <Numero nome="Receitas" valor={formatarValor(mes.receita, { oculto })} cor="text-receita" />
            <Numero nome="Investimentos" valor={formatarValor(mes.investimento, { oculto })} cor="text-investimento" />
            <Numero
              nome="% da receita gasto"
              valor={percentual === null ? "—" : formatarPercentual(percentual, { oculto })}
              cor={!oculto && percentual !== null && percentual > 100 ? "text-despesa" : "text-texto"}
              teste="percentual-gasto"
            />
            <Numero nome="Sobrou no mês" valor={formatarValor(sobrou, { oculto })} cor={!oculto && sobrou < 0 ? "text-despesa" : "text-texto"} teste="sobrou-no-mes" />
          </dl>
        </>
      )}
    </section>
  );
}

/** Todos os meses do gráfico, cada um embaixo do seu ponto na linha. O leitor de tela já ouve o mês na própria linha. */
function NomesDosMeses({ chaves, marcado }: { chaves: string[]; marcado: string }) {
  // Com meses futuros a lista pode passar de 12: a letra diminui para todos caberem a partir de 360px.
  const tamanho = chaves.length > 12 ? "text-[9px]" : chaves.length > 7 ? "text-[11px]" : "text-xs";
  return (
    <div aria-hidden="true" data-testid="meses-da-linha" className={`pointer-events-none relative -mt-5 h-5 leading-5 ${tamanho}`}>
      {chaves.map((chave, i) => (
        <span
          key={chave}
          style={{ left: `${chaves.length === 1 ? 50 : (i / (chaves.length - 1)) * 100}%` }}
          className={`absolute -translate-x-1/2 rounded-md px-0.5 ${chave === marcado ? "bg-marcado font-semibold text-white" : "text-texto-suave"}`}
        >
          {dayjs(`${chave}-01`).locale("pt-br").format("MMM")}
        </span>
      ))}
    </div>
  );
}

function Numero({ nome, valor, cor, teste }: { nome: string; valor: string; cor: string; teste?: string }) {
  return (
    <div>
      <dt>{nome}</dt>
      <dd data-testid={teste} className={`text-sm font-bold ${cor}`}>
        {valor}
      </dd>
    </div>
  );
}
