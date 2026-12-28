import { colunasDoTempo, duracao } from "../Utils/projecao";

interface ColunasDosProventosProps {
  meses: number;
  /** Proventos por mês depois de tantos meses. */
  valorEm: (mes: number) => number;
  escrever: (valor: number) => string;
}

/** Proventos por mês em cada ponto do tempo simulado, com o último em destaque. */
export function ColunasDosProventos({ meses, valorEm, escrever }: ColunasDosProventosProps) {
  const colunas = colunasDoTempo(meses).map((mes) => ({ mes, valor: valorEm(mes) }));
  const maior = Math.max(...colunas.map(({ valor }) => valor)) || 1;

  return (
    <ul aria-label="Proventos por mês" className="mx-auto flex h-72 max-w-4xl items-stretch justify-center gap-2 px-4 sm:h-80 sm:gap-6">
      {colunas.map(({ mes, valor }) => (
        <li key={mes} className="flex max-w-32 min-w-0 flex-1 flex-col-reverse items-center text-white">
          <span data-testid="mes-do-eixo" className="mt-2 text-[11px] whitespace-nowrap sm:text-sm">
            {duracao(mes)}
          </span>
          <span className="flex w-full min-h-0 flex-1 flex-col justify-end">
            <strong data-testid="valor-da-coluna" className="mb-1.5 self-center text-xs whitespace-nowrap tabular-nums sm:text-lg">
              {escrever(valor)}
            </strong>
            <span
              data-testid="coluna"
              className={`min-h-0.5 w-full rounded-t-lg transition-[height] duration-500 motion-reduce:transition-none ${mes === meses ? "bg-receita-clara" : "bg-receita-clara/40"}`}
              style={{ height: `${(valor / maior) * 85}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
