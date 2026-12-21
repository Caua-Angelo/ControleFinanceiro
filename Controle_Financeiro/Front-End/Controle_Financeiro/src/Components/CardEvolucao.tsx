import { useEffect, useRef, useState } from "react";

import { BarChart, XAxis, Bar, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

import { CardSecao } from "./CardSecao";
import { CaixaDoMes } from "./CaixaDoMes";
import { TickEixoMoeda } from "./TickEixoMoeda";
import { CustomTooltip } from "./CustomTooltip";
import { IconeGrafico } from "./IconesSecao";
import { MesesDoGrafico } from "./MesesDoGrafico";
import { TODOS_OS_MESES } from "./MonthPicker";
import { cores } from "../theme/cores";
import { LARGURA_MAXIMA_BARRA } from "../Utils/barraReceita";
import { indiceDoClique } from "../Utils/colunaClicada";
import { opacidadeDoMes } from "../Utils/opacidadeDoMes";
import { rolagemDoMes } from "../Utils/rolagemDoMes";

// Largura mínima por mês nos gráficos: abaixo disso as barras ficam espremidas e o gráfico passa a rolar na horizontal.
const LARGURA_MINIMA_MES = 46;
// No computador o gráfico de evolução não estica até a largura toda: cada mês ocupa no máximo isto, com as colunas juntas.
const LARGURA_MAXIMA_MES = 96;
const LARGURA_EIXO_EVOLUCAO = 60;

export interface MesDaEvolucao {
  mes: string;
  chave: string;
  receita: number;
  despesa: number;
  investimento: number;
  gasto: number;
  sobra: number;
  percentualGasto: number | null;
}

interface CardEvolucaoProps {
  dadosPorMes: MesDaEvolucao[];
  period: 3 | 6 | 12;
  setPeriod: (periodo: 3 | 6 | 12) => void;
  mesSelecionado: string;
  escolherMesDoGrafico: (chave: string) => void;
  mesDisponivel: (chave: string) => boolean;
  /** No celular a dica do gráfico fica cortada dentro da rolagem; lá só a caixinha do mês clicado mostra os dados. */
  telaPequena: boolean;
}

/** Card Evolução financeira: receita com a parte gasta, investimento ao lado; clicar num mês escolhe o Período. */
export function CardEvolucao({ dadosPorMes, period, setPeriod, mesSelecionado, escolherMesDoGrafico, mesDisponivel, telaPequena }: CardEvolucaoProps) {
  // No celular o gráfico rola na horizontal: mostra o mês escolhido no meio (ou, sem mês escolhido, os mais recentes).
  const rolagemEvolucaoRef = useRef<HTMLDivElement>(null);
  const indiceMesNoGrafico = dadosPorMes.findIndex((item) => item.chave === mesSelecionado);
  useEffect(() => {
    const rolagem = rolagemEvolucaoRef.current;
    if (!rolagem) return;

    const posicionar = () => {
      rolagem.scrollLeft = rolagemDoMes(indiceMesNoGrafico, dadosPorMes.length, rolagem.scrollWidth, rolagem.clientWidth);
    };
    posicionar();

    // Se a largura da tela muda (girar o celular), reposiciona.
    if (typeof ResizeObserver === "undefined") return;
    const observador = new ResizeObserver(posicionar);
    observador.observe(rolagem);
    return () => observador.disconnect();
  }, [dadosPorMes, indiceMesNoGrafico]);

  // Caixinha com os dados do mês: abre ao clicar (ou tocar, ou Enter/Espaço) num mês e fecha com o botão, Esc ou clique fora.
  const [caixaAberta, setCaixaAberta] = useState(false);
  const mesDaCaixa = caixaAberta ? dadosPorMes.find((item) => item.chave === mesSelecionado) : undefined;

  const clicarMes = (chave: string) => {
    escolherMesDoGrafico(chave);
    // Mês futuro sem lançamento não é escolhido; aí a caixinha também não abre.
    if (mesDisponivel(chave)) setCaixaAberta(true);
  };


  return (
        <CardSecao
          className="min-w-0"
          sobretitulo="Visão de longo prazo"
          titulo="Evolução financeira"
          icone={<IconeGrafico />}
          acoes={
            <div className="inline-flex w-fit rounded-lg bg-espuma p-0.5" aria-label="Período do gráfico">
              {[3, 6, 12].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p as 3 | 6 | 12)}
                  aria-pressed={period === p}
                  className={`alvo-toque rounded-md px-2.5 py-1.5 text-xs font-bold transition ${period === p ? "bg-white text-abismo shadow-sm" : "text-texto-suave hover:text-abismo"}`}
                >
                  {p} meses
                </button>
              ))}
            </div>
          }
        >
          {/* No celular, com muitos meses, o gráfico rola na horizontal em vez de espremer as barras.
              O eixo de valores fica fixo à esquerda, fora da rolagem, para continuar visível. */}
          <div data-testid="area-evolucao" className="relative mx-auto flex w-full" style={{ maxWidth: LARGURA_EIXO_EVOLUCAO + dadosPorMes.length * LARGURA_MAXIMA_MES }}>
            <div data-testid="eixo-evolucao" className="h-72 w-15 shrink-0 sm:h-48" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dadosPorMes} barGap={4} barCategoryGap="12%" margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                  <XAxis dataKey="mes" tickLine={false} axisLine={false} tick={{ fill: "transparent", fontSize: 11 }} />
                  <YAxis
                    width={60}
                    tickLine={false}
                    axisLine={false}
                    tick={<TickEixoMoeda />}
                  />
                  <Bar dataKey="gasto" stackId="mes" fill="transparent" isAnimationActive={false} />
                  <Bar dataKey="sobra" stackId="mes" fill="transparent" isAnimationActive={false} />
                  <Bar dataKey="investimento" fill="transparent" isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div ref={rolagemEvolucaoRef} data-testid="rolagem-evolucao" className="min-w-0 flex-1 overflow-x-auto">
              <div data-testid="grafico-evolucao" className="h-72 w-full sm:h-48 [&_:focus:not(:focus-visible)]:outline-none" style={{ minWidth: dadosPorMes.length * LARGURA_MINIMA_MES }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dadosPorMes}
                    barGap={4}
                    barCategoryGap="12%"
                    margin={{ top: 8, right: 10, left: 0, bottom: 0 }}
                    style={{ cursor: "pointer" }}
                    onClick={(estado, evento) => {
                      const indice = indiceDoClique(evento, estado?.activeIndex, 0, 10, dadosPorMes.length);
                      const item = indice === null ? undefined : dadosPorMes[indice];
                      if (item) clicarMes(item.chave);
                    }}
                  >
                    <XAxis
                      dataKey="mes"
                      tickLine={false}
                      axisLine={false}
                      minTickGap={6}
                      interval="preserveStartEnd"
                      tick={{ fill: cores["texto-suave"], fontSize: 11 }}
                    />
                    <YAxis hide />
                    {!telaPequena && <Tooltip content={<CustomTooltip />} />}
                    {/* Uma coluna por mês com a altura da receita: o vermelho cobre, a partir da base, só a parte gasta com despesas
                        e o verde é o que sobrou. Se a despesa passa da receita, a coluna fica toda vermelha, na altura da despesa. */}
                    <Bar dataKey="gasto" name="Despesas" stackId="mes" fill={cores.despesa} maxBarSize={LARGURA_MAXIMA_BARRA}>
                      {dadosPorMes.map((item) => (
                        <Cell key={item.chave} fillOpacity={opacidadeDoMes(item.chave, mesSelecionado === TODOS_OS_MESES ? null : mesSelecionado)} />
                      ))}
                    </Bar>
                    <Bar dataKey="sobra" name="Receitas" stackId="mes" fill={cores.receita} radius={[5, 5, 0, 0]} maxBarSize={LARGURA_MAXIMA_BARRA}>
                      {dadosPorMes.map((item) => (
                        <Cell key={item.chave} fillOpacity={opacidadeDoMes(item.chave, mesSelecionado === TODOS_OS_MESES ? null : mesSelecionado)} />
                      ))}
                    </Bar>
                    {/* Investimento: barra azul ao lado, com a mesma largura da coluna de receita e despesa. */}
                    <Bar dataKey="investimento" name="Investimentos" fill={cores.investimento} radius={[5, 5, 0, 0]} maxBarSize={LARGURA_MAXIMA_BARRA}>
                      {dadosPorMes.map((item) => (
                        <Cell key={item.chave} fillOpacity={opacidadeDoMes(item.chave, mesSelecionado === TODOS_OS_MESES ? null : mesSelecionado)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            {mesDaCaixa && (
              // Dentro da área do gráfico e fora da rolagem, para não ficar cortada: no celular presa à base, no computador no canto de cima.
              <CaixaDoMes
                chave={mesDaCaixa.chave}
                receita={mesDaCaixa.receita}
                despesa={mesDaCaixa.despesa}
                investimento={mesDaCaixa.investimento}
                percentualGasto={mesDaCaixa.percentualGasto}
                onFechar={() => setCaixaAberta(false)}
                className="inset-x-1 bottom-1 sm:inset-x-auto sm:bottom-auto sm:right-1 sm:top-1 sm:w-64"
              />
            )}
          </div>
          {/* Legenda fora da rolagem, para continuar visível no celular */}
          <MesesDoGrafico
            testId="meses-evolucao"
            rotulo="Escolher mês no gráfico Evolução financeira"
            meses={dadosPorMes.map((item) => ({ chave: item.chave, disponivel: mesDisponivel(item.chave) }))}
            selecionado={mesSelecionado}
            onEscolher={clicarMes}
          />
          <ul data-testid="legenda-evolucao" className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-medium">
            <li className="flex items-center gap-1.5 text-receita"><span className="h-2.5 w-2.5 rounded-sm bg-receita" />Receitas</li>
            <li className="flex items-center gap-1.5 text-despesa"><span className="h-2.5 w-2.5 rounded-sm bg-despesa" />Despesas (parte da receita gasta)</li>
            <li className="flex items-center gap-1.5 text-investimento"><span className="h-2.5 w-2.5 rounded-sm bg-investimento" />Investimentos</li>
          </ul>
        </CardSecao>
  );
}
