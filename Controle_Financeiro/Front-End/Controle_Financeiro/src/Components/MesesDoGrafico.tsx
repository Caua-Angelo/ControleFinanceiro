import dayjs from "dayjs";

export interface MesDoGrafico {
  /** Mês no formato YYYY-MM. */
  chave: string;
  /** Se o mês pode ser escolhido (meses futuros sem lançamento não podem). */
  disponivel?: boolean;
}

interface MesesDoGraficoProps {
  meses: MesDoGrafico[];
  selecionado: string;
  onEscolher: (chave: string) => void;
  /** Nome do grupo para leitores de tela, por exemplo "Escolher mês no gráfico Evolução financeira". */
  rotulo: string;
  testId?: string;
}

/**
 * Versão por teclado do clique nas colunas de um gráfico: um botão por mês, escondido até receber foco (Tab).
 * Enter ou Espaço no botão faz o mesmo que clicar na coluna do mês.
 */
export function MesesDoGrafico({ meses, selecionado, onEscolher, rotulo, testId }: MesesDoGraficoProps) {
  return (
    <div
      role="group"
      aria-label={rotulo}
      data-testid={testId}
      className="sr-only focus-within:not-sr-only focus-within:mt-2 focus-within:flex focus-within:flex-wrap focus-within:gap-1"
    >
      {meses.map(({ chave, disponivel = true }) => {
        const nome = dayjs(`${chave}-01`).format("MMMM [de] YYYY");
        return (
          <button
            key={chave}
            type="button"
            disabled={!disponivel}
            aria-pressed={chave === selecionado}
            onClick={() => onEscolher(chave)}
            className="rounded-md border border-borda bg-superficie px-2 py-1 text-xs font-medium text-texto focus:outline-none focus:ring-2 focus:ring-tinta disabled:opacity-50 aria-pressed:border-tinta aria-pressed:text-tinta"
          >
            Ver {nome}
          </button>
        );
      })}
    </div>
  );
}

