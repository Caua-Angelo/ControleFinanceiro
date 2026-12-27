import { CardSecao } from "./CardSecao";
import { IconeMais } from "./IconesSecao";

export interface Passo {
  titulo: string;
  descricao: string;
  feito?: boolean;
  /** Sem ele, o passo ainda espera os dados que a janela precisa. */
  onAbrir?: () => void;
}

/** Por onde começar numa conta que ainda não tem nenhum lançamento. */
export function PrimeirosPassos({ passos, onDispensar }: { passos: Passo[]; onDispensar: () => void }) {
  return (
    <CardSecao
      titulo="Primeiros passos"
      icone={<IconeMais />}
      descricao="Comece por onde preferir. Este card some depois do primeiro lançamento."
      acoes={
        <button
          type="button"
          onClick={onDispensar}
          className="botao-contorno alvo-toque rounded-lg border border-borda px-4 py-2 text-sm font-semibold text-texto transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
        >
          Dispensar
        </button>
      }
    >
      <ol data-testid="primeiros-passos" className="grid gap-3 md:grid-cols-2">
        {passos.map(({ titulo, descricao, feito = false, onAbrir }, indice) => (
          <li key={titulo}>
            <button
              type="button"
              onClick={onAbrir}
              disabled={!onAbrir}
              className="botao-contorno flex h-full w-full items-start gap-3 rounded-xl border border-borda bg-superficie p-4 text-left transition enabled:hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30 disabled:cursor-not-allowed"
            >
              <span
                aria-hidden="true"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${feito ? "bg-receita/15 text-receita" : "bg-tinta text-white"}`}
              >
                {feito ? "✓" : indice + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-texto">
                  {titulo}
                  {feito && <span className="ml-2 font-semibold text-receita">Feito</span>}
                </span>
                <span className="mt-0.5 block text-sm text-texto-suave">{descricao}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </CardSecao>
  );
}
