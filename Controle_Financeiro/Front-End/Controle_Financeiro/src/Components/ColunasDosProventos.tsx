import { useState } from "react";

import { anosDasColunas } from "../Utils/projecao";

interface ColunasDosProventosProps {
  anos: number;
  /** Soma dos proventos do primeiro, do segundo, do terceiro ano... */
  totalDoAno: (ano: number) => number;
  /** Quanto a pessoa teria investido no fim daquele ano. */
  patrimonioNoAno: (ano: number) => string;
  escrever: (valor: number) => string;
}

/** No celular, só a etiqueta do meio fica centralizada na coluna: as outras crescem para dentro, para não saírem da tela. */
const ladoNoCelular = (i: number, quantas: number) => {
  const doMeio = i - (quantas - 1) / 2;
  return doMeio < 0 ? "max-sm:left-0" : doMeio > 0 ? "max-sm:right-0" : "max-sm:left-1/2 max-sm:-translate-x-1/2";
};

/** Proventos de cada ano simulado, com a média por mês e o total. No celular, os valores não cabem em cima das colunas e vão para uma tabela. */
export function ColunasDosProventos({ anos, totalDoAno, patrimonioNoAno, escrever }: ColunasDosProventosProps) {
  const [aberta, setAberta] = useState<number | null>(null);
  const colunas = anosDasColunas(anos).map((ano) => ({ ano, total: totalDoAno(ano) }));
  const maior = Math.max(...colunas.map(({ total }) => total)) || 1;

  return (
    <>
      <ul
        aria-label="Proventos de cada ano"
        className="mx-auto flex h-64 max-w-4xl items-stretch justify-center gap-2 px-4 pt-12 [--valores:0rem] sm:h-104 sm:gap-6 sm:[--valores:7.5rem]"
      >
        {colunas.map(({ ano, total }, i) => (
          <li key={ano} className="flex max-w-36 min-w-0 flex-1">
            <button
              type="button"
              onMouseEnter={() => setAberta(ano)}
              onMouseLeave={() => setAberta(null)}
              onFocus={() => setAberta(ano)}
              onBlur={() => setAberta(null)}
              onClick={() => setAberta(ano)}
              onKeyDown={(evento) => evento.key === "Escape" && setAberta(null)}
              className="flex w-full cursor-default flex-col-reverse items-center rounded-lg text-center text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50"
            >
              <span data-testid="mes-do-eixo" className="mt-2 text-xs whitespace-nowrap sm:text-sm">
                {ano}º ano
              </span>{" "}
              <span className="flex min-h-0 w-full flex-1 flex-col justify-end">
                <span className="relative">
                  <span
                    data-testid="patrimonio-da-coluna"
                    className={
                      aberta === ano
                        ? `absolute bottom-2 z-10 rounded-xl border border-white/20 bg-oceano px-3 py-2 text-xs whitespace-nowrap tabular-nums shadow-lg sm:text-sm sm:left-1/2 sm:-translate-x-1/2 ${ladoNoCelular(i, colunas.length)}`
                        : "sr-only"
                    }
                  >
                    Patrimônio total: <strong>{patrimonioNoAno(ano)}</strong>
                  </span>
                </span>{" "}
                {[
                  { valor: total / 12, nome: "média por mês" },
                  { valor: total, nome: "total no ano" },
                ].map(({ valor, nome }) => (
                  <span key={nome} className="mb-2 hidden flex-col items-center whitespace-nowrap sm:flex">
                    <strong data-testid="valor-da-coluna" className="text-sm leading-6 tabular-nums lg:text-base">
                      {escrever(valor)}
                    </strong>{" "}
                    <span className="text-xs">{nome}</span>
                  </span>
                ))}
                <span
                  data-testid="coluna"
                  className={`min-h-0.5 w-full shrink-0 rounded-t-lg transition-[height] duration-500 motion-reduce:transition-none ${ano === anos ? "bg-receita-clara" : aberta === ano ? "bg-receita-clara/70" : "bg-receita-clara/40"}`}
                  style={{ height: `calc((100% - var(--valores)) * ${total / maior})` }}
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <table aria-label="Proventos de cada ano" className="mx-auto mt-4 w-[calc(100%-2rem)] text-sm whitespace-nowrap text-white tabular-nums max-[359px]:text-xs sm:hidden">
        <thead>
          <tr className="text-right text-xs">
            <th scope="col" className="pb-1 text-left font-normal">
              Ano
            </th>
            <th scope="col" className="pb-1 font-normal">
              Média por mês
            </th>
            <th scope="col" className="pb-1 font-normal">
              Total no ano
            </th>
          </tr>
        </thead>
        <tbody>
          {colunas.map(({ ano, total }) => (
            <tr key={ano} className="border-t border-white/20 text-right">
              <th scope="row" className="py-2 text-left font-normal">
                {ano}º ano
              </th>
              <td className="font-semibold">{escrever(total / 12)}</td>
              <td className="font-semibold">{escrever(total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
