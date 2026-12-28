import { anosDasColunas } from "../Utils/projecao";

interface ColunasDosProventosProps {
  anos: number;
  /** Soma dos proventos do primeiro, do segundo, do terceiro ano... */
  totalDoAno: (ano: number) => number;
  escrever: (valor: number) => string;
}

/** Proventos de cada ano simulado, com a média por mês e o total. No celular, os valores não cabem em cima das colunas e vão para uma tabela. */
export function ColunasDosProventos({ anos, totalDoAno, escrever }: ColunasDosProventosProps) {
  const colunas = anosDasColunas(anos).map((ano) => ({ ano, total: totalDoAno(ano) }));
  const maior = Math.max(...colunas.map(({ total }) => total)) || 1;

  return (
    <>
      <ul
        aria-label="Proventos de cada ano"
        className="mx-auto flex h-52 max-w-4xl items-stretch justify-center gap-2 px-4 [--valores:0rem] sm:h-96 sm:gap-6 sm:[--valores:7.5rem]"
      >
        {colunas.map(({ ano, total }) => (
          <li key={ano} className="flex max-w-36 min-w-0 flex-1 flex-col-reverse items-center text-center text-white">
            <span data-testid="mes-do-eixo" className="mt-2 text-xs whitespace-nowrap sm:text-sm">
              {ano}º ano
            </span>
            <span className="flex min-h-0 w-full flex-1 flex-col justify-end">
              {[
                { valor: total / 12, nome: "média por mês" },
                { valor: total, nome: "total no ano" },
              ].map(({ valor, nome }) => (
                <span key={nome} className="mb-2 hidden flex-col items-center whitespace-nowrap sm:flex">
                  <strong data-testid="valor-da-coluna" className="text-lg leading-6 tabular-nums">
                    {escrever(valor)}
                  </strong>{" "}
                  <span className="text-xs">{nome}</span>
                </span>
              ))}
              <span
                data-testid="coluna"
                className={`min-h-0.5 w-full shrink-0 rounded-t-lg transition-[height] duration-500 motion-reduce:transition-none ${ano === anos ? "bg-receita-clara" : "bg-receita-clara/40"}`}
                style={{ height: `calc((100% - var(--valores)) * ${total / maior})` }}
              />
            </span>
          </li>
        ))}
      </ul>
      <table aria-label="Proventos de cada ano" className="mx-auto mt-4 w-[calc(100%-2rem)] text-sm text-white tabular-nums sm:hidden">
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
