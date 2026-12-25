import { useEffect, useId, useState } from "react";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { CaixaDoMes } from "./CaixaDoMes";
import { DadosDoMes } from "./CustomTooltip";
import { useTemHover } from "../Utils/useTemHover";
import { formatarValor } from "../Utils/formatarValor";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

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

const ALTURA_MAXIMA = 104;

/** Mini gráfico de evolução da Visão geral: a coluna é a receita com a parte gasta preenchida de vermelho, investimento ao lado. */
export function MiniEvolucao({ dados, selecionado, periodo, onPeriodo, onEscolher, mesDisponivel, onExpandir }: MiniEvolucaoProps) {
  const maior = Math.max(1, ...dados.map((m) => Math.max(m.gasto + m.sobra, m.investimento)));
  const altura = (valor: number) => (valor > 0 ? Math.max(4, Math.round((valor / maior) * ALTURA_MAXIMA)) : 0);

  // No computador (com mouse) os dados do mês aparecem numa dica ao passar o mouse ou pôr o foco, e o clique só escolhe o mês.
  // No celular (só toque) o toque escolhe o mês e abre a caixinha, que fecha com o X, Esc ou toque fora.
  const temHover = useTemHover();
  const idDica = useId();
  // Mais de 10 colunas (12 meses + os futuros) num card estreito: barras finas e nome de um mês sim, um não.
  const denso = dados.length > 10;
  // Receita/despesa e investimento usam a mesma largura, como no gráfico grande.
  const larguraDaColuna = denso ? "w-1.5 sm:w-2" : "w-3 sm:w-3.5";
  const indiceSelecionado = Math.max(0, dados.findIndex((mes) => mes.chave === selecionado));
  const { oculto } = useValoresVisiveis();
  const [mesDaDica, setMesDaDica] = useState<string | null>(null);
  const [caixaAberta, setCaixaAberta] = useState(false);
  const mesDaCaixa = caixaAberta && !temHover ? dados.find((mes) => mes.chave === selecionado) : undefined;
  const indiceDaDica = mesDaDica === null ? -1 : dados.findIndex((mes) => mes.chave === mesDaDica);
  const dica = indiceDaDica >= 0 ? dados[indiceDaDica] : undefined;
  // A dica abre logo abaixo do mini card, sem cobrir as colunas, presa à borda do lado do mês.
  const ladoDaDica = indiceDaDica < dados.length / 2 ? "left-2" : "right-2";

  const clicarMes = (chave: string) => {
    onEscolher(chave);
    if (!temHover) setCaixaAberta(true);
  };

  useEffect(() => {
    if (mesDaDica === null) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setMesDaDica(null);
    };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [mesDaDica]);

  return (
    <section data-testid="mini-evolucao" className="relative rounded-2xl border border-borda bg-white p-4 shadow-lg shadow-abismo/25 sm:p-5">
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
                className={`alvo-toque rounded-md px-1 py-0.5 transition sm:px-1.5 ${periodo === p ? "bg-tinta/10 text-tinta-escura underline" : "text-texto-suave hover:text-abismo"}`}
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
              className="alvo-toque flex h-7 w-7 sm:ml-1 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-abismo focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div data-testid="colunas-mini" className="flex items-end justify-between gap-0.5 pb-1" style={{ minHeight: ALTURA_MAXIMA + 24 }}>
        {dados.map((mes, indice) => {
          const ativo = mes.chave === selecionado;
          // Com muitos meses (12m + futuros) não cabe o nome de todos: mostra um sim, um não, sempre com o mês escolhido.
          const nomeVisivel = !denso || Math.abs(indice - indiceSelecionado) % 2 === 0;
          const disponivel = mesDisponivel(mes.chave);
          const nome = dayjs(`${mes.chave}-01`).locale("pt-br");
          return (
            <button
              key={mes.chave}
              type="button"
              data-testid="mini-mes"
              disabled={!disponivel}
              aria-pressed={ativo}
              aria-describedby={temHover && mesDaDica === mes.chave ? idDica : undefined}
              onMouseEnter={temHover && disponivel ? () => setMesDaDica(mes.chave) : undefined}
              onMouseLeave={temHover ? () => setMesDaDica(null) : undefined}
              onFocus={temHover ? () => setMesDaDica(mes.chave) : undefined}
              onBlur={temHover ? () => setMesDaDica(null) : undefined}
              aria-label={`${nome.format("MMMM [de] YYYY")}: receitas ${formatarValor(mes.receita, { oculto })}, investimentos ${formatarValor(mes.investimento, { oculto })}`}
              onClick={() => clicarMes(mes.chave)}
              className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-1 self-stretch rounded-md pt-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30 disabled:cursor-not-allowed"
            >
              <span className={`flex items-end gap-0.5 ${ativo ? "" : "opacity-45 group-enabled:group-hover:opacity-80"}`}>
                <span className={`flex flex-col-reverse overflow-hidden rounded-t ${larguraDaColuna}`}>
                  <span data-parte="gasto" className="block bg-despesa" style={{ height: altura(mes.gasto) }} />
                  <span data-parte="sobra" className="block bg-receita" style={{ height: mes.sobra > 0 ? altura(mes.gasto + mes.sobra) - altura(mes.gasto) : 0 }} />
                </span>
                <span data-parte="investimento" className={`block rounded-t bg-investimento ${larguraDaColuna}`} style={{ height: altura(mes.investimento) }} />
              </span>
              <span data-testid="nome-mini-mes" className={`text-[11px] ${ativo ? "font-bold text-abismo" : "text-texto-suave"} ${nomeVisivel ? "" : "invisible"}`}>
                {nome.format("MMM")}
              </span>
            </button>
          );
        })}
      </div>

      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-texto-suave">
        <li className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-receita" />receita</li>
        <li className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-despesa" />parte gasta</li>
        <li className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-investimento" />investido</li>
      </ul>

      {temHover && dica && (
        // Dica sem receber o mouse (pointer-events-none), por cima do card de baixo, para não esconder o gráfico.
        <div
          id={idDica}
          role="tooltip"
          data-testid="dica-mini-mes"
          className={`pointer-events-none absolute top-full z-20 mt-2 w-64 rounded-xl border border-borda bg-white px-4 py-3 shadow-lg shadow-abismo/25 ${ladoDaDica}`}
        >
          <p className="mb-3 text-sm font-bold text-abismo first-letter:uppercase">{dayjs(`${dica.chave}-01`).locale("pt-br").format("MMMM [de] YYYY")}</p>
          <DadosDoMes
            receita={dica.receita}
            despesa={dica.gasto}
            investimento={dica.investimento}
            percentualGasto={dica.receita > 0 ? (dica.gasto / dica.receita) * 100 : null}
          />
        </div>
      )}

      {mesDaCaixa && (
        // Presa à base do mini card, na largura dele, para não ficar cortada nem no celular.
        <CaixaDoMes
          chave={mesDaCaixa.chave}
          receita={mesDaCaixa.receita}
          despesa={mesDaCaixa.gasto}
          investimento={mesDaCaixa.investimento}
          percentualGasto={mesDaCaixa.receita > 0 ? (mesDaCaixa.gasto / mesDaCaixa.receita) * 100 : null}
          onFechar={() => setCaixaAberta(false)}
          className="inset-x-2 bottom-2"
        />
      )}
    </section>
  );
}
