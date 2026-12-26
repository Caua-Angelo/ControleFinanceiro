import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { formatarValor } from "../Utils/formatarValor";
import type { TotaisDoMes } from "../Utils/historicoTotais";
import { valorSemCentavos } from "../Utils/resumo";

const SERIES = [
  { nome: "Gastos", campo: "despesas", linha: "stroke-despesa-clara", area: "fill-despesa-clara", ponto: "bg-despesa-clara" },
  { nome: "Investimentos", campo: "investimentos", linha: "stroke-investimento-claro", area: "fill-investimento-claro", ponto: "bg-investimento-claro" },
] as const;

/** Altura livre acima do maior valor, para o número dele. */
const RESPIRO = 1.18;
/** Pontos mais próximos que isto (em % da altura) teriam os números um sobre o outro. */
const PERTO = 14;

const nomeDoMes = (chave: string, formato: string) => dayjs(`${chave}-01`).locale("pt-br").format(formato);

/** Curvas de gastos e investimentos mês a mês, na mesma escala. O número dos outros meses aparece ao passar o mouse. */
export function CurvasDaAnalise({ meses, oculto }: { meses: TotaisDoMes[]; oculto: boolean }) {
  const topo = Math.max(1, ...meses.flatMap((mes) => [mes.despesas, mes.investimentos])) * RESPIRO;
  const x = (i: number) => ((i + 0.5) / meses.length) * 100;
  const y = (valor: number) => 100 - (valor / topo) * 100;

  const curva = (valores: number[]) =>
    valores
      .map((valor, i) => {
        if (i === 0) return `M${x(0)},${y(valor)}`;
        const meio = (x(i - 1) + x(i)) / 2;
        return `C${meio},${y(valores[i - 1])} ${meio},${y(valor)} ${x(i)},${y(valor)}`;
      })
      .join(" ");

  const series = SERIES.map((serie) => {
    const valores = meses.map((mes) => mes[serie.campo]);
    // Só o primeiro maior e o primeiro menor: meses iguais encheriam o gráfico de números repetidos.
    const destaques = new Set([valores.indexOf(Math.max(...valores)), valores.indexOf(Math.min(...valores)), valores.length - 1]);
    return { ...serie, valores, destaques };
  });

  return (
    <div className="min-w-0">
      <ul className="flex gap-5 text-sm text-white">
        {series.map((serie) => (
          <li key={serie.nome} className="flex items-center gap-2">
            <span aria-hidden="true" className={`h-1 w-5 rounded-full ${serie.ponto}`} />
            {serie.nome}
          </li>
        ))}
      </ul>

      <ul className="sr-only text-white">
        {meses.map((mes) => (
          <li key={mes.chave}>
            {`${nomeDoMes(mes.chave, "MMMM [de] YYYY")}: gastos ${formatarValor(mes.despesas, { oculto })}, investimentos ${formatarValor(mes.investimentos, { oculto })}`}
          </li>
        ))}
      </ul>

      <div aria-hidden="true">
        <div className="relative mt-2 h-52 sm:h-60">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            {meses.length > 1 &&
              series.map((serie) => (
                <g key={serie.nome} data-testid="curva">
                  <path d={`${curva(serie.valores)} L${x(meses.length - 1)},100 L${x(0)},100Z`} className={serie.area} opacity={0.14} />
                  <path d={curva(serie.valores)} fill="none" strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" className={serie.linha} />
                </g>
              ))}
          </svg>
          <div className="absolute inset-0 flex">
            {meses.map((mes, i) => (
              <div key={mes.chave} className="group relative min-w-0 flex-1">
                {series.map((serie, s) => {
                  const altura = y(serie.valores[i]);
                  const outra = y(series[1 - s].valores[i]);
                  const embaixo = Math.abs(altura - outra) < PERTO && (altura > outra || (altura === outra && s === 1));
                  const visivel = serie.destaques.has(i) ? "" : "opacity-0 transition-opacity group-hover:opacity-100";
                  return (
                    <span key={serie.nome} data-testid={serie.destaques.has(i) ? "ponto-destaque" : "ponto"} className={`absolute left-1/2 ${visivel}`} style={{ top: `${altura}%` }}>
                      <span className={`absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-3 ring-abismo ${serie.ponto}`} />
                      {!oculto && (
                        <span className={`absolute -translate-x-1/2 whitespace-nowrap text-sm font-semibold tabular-nums text-white ${embaixo ? "top-2" : "bottom-2.5"}`}>
                          {valorSemCentavos(serie.valores[i]).replace("R$", "").trim()}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-2 flex">
          {meses.map((mes) => (
            <span key={mes.chave} className="min-w-0 flex-1 text-center text-[11px] text-white sm:text-xs">
              {nomeDoMes(mes.chave, "MMM")}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
