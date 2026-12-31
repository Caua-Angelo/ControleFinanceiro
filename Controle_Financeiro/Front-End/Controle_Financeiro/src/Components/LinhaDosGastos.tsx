import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { useAjuste } from "../previa/ajustes";
import { formatarValor } from "../Utils/formatarValor";
import { valorSemCentavos } from "../Utils/resumo";
import { SeletorPeriodo, type PeriodoEscolhivel } from "./SeletorPeriodo";
import { valoresQueCabem } from "../Utils/valoresQueCabem";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { simboloDaMoeda } from "../Utils/moeda";

export interface GastoDoMes {
  /** YYYY-MM */
  chave: string;
  despesa: number;
}

/** Mais meses que isto não cabem com todos os nomes: aparecem os que cabem, com o ano. */
const MESES_COM_TODOS_OS_NOMES = 16;
/** Em px, de cada lado: num período longo, os textos das pontas são mais largos que o espaço do mês. */
const FOLGA = 18;
/** Mais meses que isto, as bolinhas virariam uma faixa: só o mês em destaque tem a dele. */
const MESES_COM_BOLINHA = 24;

interface LinhaDosGastosProps {
  /** Um item por mês do período. */
  dados: GastoDoMes[];
  selecionado: string;
  periodo: PeriodoEscolhivel;
  onEscolher: (chave: string) => void;
  mesDisponivel: (chave: string) => boolean;
  /** Abre o gráfico de evolução expandido num modal. */
  onExpandir?: () => void;
}

/** Em px. */
const ALTURA_NORMAL = 56;
const ALTURA_NA_COLUNA = 120;
/** Espaço para as bolinhas não serem cortadas em cima e embaixo. */
const MARGEM = 7;

const nomeDoMes = (chave: string, formato: string) => dayjs(`${chave}-01`).locale("pt-br").format(formato);

/** Largura do elemento na tela, para saber quantos valores cabem. No jsdom é 0. */
function useLargura() {
  const ref = useRef<HTMLDivElement>(null);
  const [largura, setLargura] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const observador = new ResizeObserver(([{ contentRect }]) => setLargura(contentRect.width));
    observador.observe(ref.current);
    return () => observador.disconnect();
  }, []);
  return { ref, largura };
}

/** Linha dos gastos por mês do card "Resumo", com o valor de cada mês em cima. Clicar, tocar ou usar as setas escolhe o mês. */
export function LinhaDosGastos({ dados, selecionado, periodo, onEscolher, mesDisponivel, onExpandir }: LinhaDosGastosProps) {
  const { oculto } = useValoresVisiveis();
  const naColuna = useAjuste("grade");
  const ALTURA = naColuna ? ALTURA_NA_COLUNA : ALTURA_NORMAL;
  const degrade = useId();
  const { ref, largura } = useLargura();
  // Mês marcado enquanto a pessoa passa o mouse ou arrasta; só vira o Período ao soltar.
  const [marcado, setMarcado] = useState<string | null>(null);

  const mesAtual = dayjs().format("YYYY-MM");
  const meses = dados.filter((mes) => mes.chave <= mesAtual || mesDisponivel(mes.chave));

  const posicao = (chave: string | null) => meses.findIndex((mes) => mes.chave === chave);
  // -1 em "Todos os meses" ou num mês fora do período: nenhum mês fica em destaque.
  const destaque = marcado === null ? posicao(selecionado) : posicao(marcado);
  const indice = destaque < 0 ? meses.length - 1 : destaque;
  const mes = meses[indice];

  const maior = Math.max(1, ...meses.map(({ despesa }) => despesa));
  const x = (i: number) => ((i + 0.5) / meses.length) * 100;
  const y = (i: number) => ALTURA - MARGEM - (meses[i].despesa / maior) * (ALTURA - 2 * MARGEM);
  const curva = meses.map((_, i) => (i === 0 ? `M${x(0)},${y(0)}` : `C${(x(i - 1) + x(i)) / 2},${y(i - 1)} ${(x(i - 1) + x(i)) / 2},${y(i)} ${x(i)},${y(i)}`)).join(" ");

  const longo = meses.length > MESES_COM_TODOS_OS_NOMES;
  const larguraDaLinha = longo ? largura - 2 * FOLGA : largura;

  const textos = meses.map(({ despesa }) => valorSemCentavos(despesa).replace(simboloDaMoeda(), "").trim());
  const cabem = valoresQueCabem(textos, larguraDaLinha, indice);

  const nomes = meses.map(({ chave }) => nomeDoMes(chave, longo ? "MMM/YY" : "MMM"));
  const nomesQueCabem = longo ? valoresQueCabem(nomes, larguraDaLinha, indice) : nomes.map(() => true);

  function escolher(chave: string | undefined) {
    if (chave && chave !== selecionado && mesDisponivel(chave)) onEscolher(chave);
  }

  function mesEm(evento: PointerEvent<HTMLDivElement>) {
    const { left, width } = evento.currentTarget.getBoundingClientRect();
    const i = Math.floor(((evento.clientX - left) / width) * meses.length);
    return meses[Math.max(0, Math.min(meses.length - 1, i))].chave;
  }

  function aoTeclar(evento: KeyboardEvent) {
    const destino = { ArrowLeft: indice - 1, ArrowDown: indice - 1, ArrowRight: indice + 1, ArrowUp: indice + 1, Home: 0, End: meses.length - 1 }[evento.key];
    if (destino === undefined) return;
    evento.preventDefault();
    escolher(meses[destino]?.chave);
  }

  return (
    <div data-testid="linha-dos-gastos" ref={ref} className="min-w-0">
      <div className="mb-1 flex items-center justify-between gap-2">
        <h3 className={naColuna ? "titulo-degrade text-base font-bold" : "text-xs font-medium text-texto-suave"}>Gastos por mês</h3>
        <div className="flex items-center gap-1">
          <SeletorPeriodo rotulo="Período da linha dos gastos" pequeno {...periodo} />
          {onExpandir && (
            <button
              type="button"
              aria-label="Ver o gráfico maior"
              title="Ver o gráfico maior"
              onClick={onExpandir}
              className="alvo-toque flex h-7 w-7 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {mes && (
        <div
          role="slider"
          tabIndex={0}
          aria-label={`Gastos de ${nomeDoMes(mes.chave, "MMMM [de] YYYY")}`}
          aria-valuemin={0}
          aria-valuemax={meses.length - 1}
          aria-valuenow={indice}
          aria-valuetext={`${nomeDoMes(mes.chave, "MMM/YY")}, ${formatarValor(mes.despesa, { oculto })}`}
          onKeyDown={aoTeclar}
          onPointerDown={(evento) => {
            if (!evento.isPrimary || evento.button !== 0) return;
            evento.currentTarget.setPointerCapture?.(evento.pointerId);
            setMarcado(mesEm(evento));
          }}
          onPointerMove={(evento) => {
            if (evento.pointerType === "mouse" || marcado !== null) setMarcado(mesEm(evento));
          }}
          onPointerUp={(evento) => {
            if (marcado === null) return;
            escolher(mesEm(evento));
            setMarcado(null);
          }}
          onPointerCancel={() => setMarcado(null)}
          onPointerLeave={() => setMarcado(null)}
          style={{ marginInline: longo ? FOLGA : 0 }}
          className="cursor-pointer touch-pan-y select-none rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
        >
          <div aria-hidden="true">
            <div data-testid="valores-da-linha" className="flex h-4 text-[11px] leading-4 tabular-nums">
              {!oculto &&
                meses.map(({ chave }, i) => (
                  <span key={chave} className={`flex min-w-0 flex-1 justify-center whitespace-nowrap ${i === destaque ? "font-bold text-despesa" : "text-texto-suave"}`}>
                    {cabem[i] && textos[i]}
                  </span>
                ))}
            </div>

            <div className="relative text-barra-despesa" style={{ height: ALTURA }}>
              <svg viewBox={`0 0 100 ${ALTURA}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                <defs>
                  <linearGradient id={degrade} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="currentColor" stopOpacity={0.4} />
                    <stop offset="1" stopColor="currentColor" stopOpacity={0} />
                  </linearGradient>
                </defs>
                {meses.length > 1 && (
                  <>
                    <path d={`${curva} L${x(meses.length - 1)},${ALTURA} L${x(0)},${ALTURA}Z`} fill={`url(#${degrade})`} />
                    <path d={curva} fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  </>
                )}
              </svg>
              {meses.map(({ chave }, i) => (meses.length <= MESES_COM_BOLINHA || i === indice) && (
                <span
                  key={chave}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-barra-despesa ${i === destaque ? "size-3 ring-2 ring-superficie" : "size-1.5"}`}
                  style={{ left: `${x(i)}%`, top: y(i) }}
                />
              ))}
            </div>

            {/* Com meses futuros a lista pode passar de 12: a letra diminui para todos caberem a partir de 360px. */}
            <div data-testid="meses-da-linha" className={`flex h-5 leading-5 ${longo ? "text-[11px]" : meses.length > 12 ? "text-[9px]" : meses.length > 7 ? "text-[11px]" : "text-xs"}`}>
              {meses.map(({ chave }, i) => (
                <span key={chave} className="flex min-w-0 flex-1 justify-center">
                  {nomesQueCabem[i] && (
                    <span className={`whitespace-nowrap rounded-md px-0.5 ${i === destaque ? "bg-marcado font-semibold text-white" : "text-texto-suave"}`}>{nomes[i]}</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
