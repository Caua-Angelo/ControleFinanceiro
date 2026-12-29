import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { formatarValor } from "../Utils/formatarValor";
import type { TotaisDoMes } from "../Utils/historicoTotais";
import { valorSemCentavos } from "../Utils/resumo";
import { posicionarRotulos } from "../Utils/rotulosDasCurvas";
import { simboloDaMoeda } from "../Utils/moeda";

const SERIES = [
  { nome: "Gastos", campo: "despesas", linha: "stroke-despesa-clara", area: "fill-despesa-clara", ponto: "bg-despesa-clara" },
  { nome: "Investimentos", campo: "investimentos", linha: "stroke-investimento-claro", area: "fill-investimento-claro", ponto: "bg-investimento-claro" },
] as const;

/** Em px. É fixa porque o lugar dos números depende dela. */
const ALTURA = 224;
/** Altura livre acima do maior valor, para até dois números empilhados. */
const RESPIRO = 1.3;

/** Até aqui cabe o nome de todos os meses no celular. Acima, os nomes ganham o ano e aparecem só alguns. */
const MESES_COM_TODOS_OS_NOMES = 12;
const NOMES_QUE_CABEM = 6;
/** Em px, de cada lado: num período longo, os nomes e os números das pontas são mais largos que o espaço do mês. */
const FOLGA = 16;
const LARGURA_NO_CELULAR = 290;

const nomeDoMes = (chave: string, formato: string) => dayjs(`${chave}-01`).locale("pt-br").format(formato);

/** Curvas de gastos e investimentos mês a mês, na mesma escala. O número dos outros meses aparece ao passar o mouse. */
export function CurvasDaAnalise({ meses, oculto }: { meses: TotaisDoMes[]; oculto: boolean }) {
  const longo = meses.length > MESES_COM_TODOS_OS_NOMES;
  const cadaQuantos = longo ? Math.ceil(meses.length / NOMES_QUE_CABEM) : 1;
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
    // Mês com mais vendas do que compras tem investimento negativo; a curva fica em zero, e a lista para leitor de tela mostra o valor.
    const valores = meses.map((mes) => Math.max(0, mes[serie.campo]));
    // Só o primeiro maior e o primeiro menor: meses iguais encheriam o gráfico de números repetidos.
    const destaques = new Set([valores.indexOf(Math.max(...valores)), valores.indexOf(Math.min(...valores)), valores.length - 1]);
    return { ...serie, valores, destaques };
  });

  const numero = (valor: number) => valorSemCentavos(valor).replace(simboloDaMoeda(), "").trim();
  // Mês a mês, com as duas séries de cada mês juntas.
  const rotulos = posicionarRotulos(
    meses.flatMap((_, mes) =>
      series.map(({ valores, destaques }) => ({ mes, y: (y(valores[mes]) * ALTURA) / 100, texto: numero(valores[mes]), destaque: destaques.has(mes) })),
    ),
    meses.length,
    LARGURA_NO_CELULAR - (longo ? 2 * FOLGA : 0),
  );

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

      <div aria-hidden="true" style={{ paddingInline: longo ? FOLGA : 0 }}>
        <div className="relative mt-2" style={{ height: ALTURA }}>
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
              <div key={mes.chave} data-testid="coluna-da-curva" className="group relative min-w-0 flex-1 hover:z-10">
                {series.map((serie, s) => {
                  const { subir, fixo } = rotulos[i * series.length + s];
                  // O número do mouse tem fundo, para ser lido mesmo em cima do número escrito num mês vizinho.
                  const visivel = fixo ? "" : "opacity-0 transition-opacity group-hover:opacity-100";
                  return (
                    <span key={serie.nome} data-testid={fixo ? "ponto-destaque" : "ponto"} className={`absolute left-1/2 ${visivel}`} style={{ top: `${y(serie.valores[i])}%` }}>
                      <span data-testid="bolinha" className={`absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-3 ring-abismo ${serie.ponto}`} />
                      {!oculto && (
                        <span data-testid="numero" className={`contorno-abismo absolute -translate-x-1/2 whitespace-nowrap text-sm font-semibold tabular-nums text-white ${fixo ? "" : "rounded bg-abismo px-1"}`} style={{ bottom: 10 + subir }}>
                          {numero(serie.valores[i])}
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
          {meses.map((mes, i) => (
            <span key={mes.chave} className="flex h-4 min-w-0 flex-1 justify-center text-[11px] whitespace-nowrap text-white sm:text-xs">
              {(meses.length - 1 - i) % cadaQuantos === 0 && <span data-testid="mes-da-curva">{nomeDoMes(mes.chave, longo ? "MMM/YY" : "MMM")}</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
