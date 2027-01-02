import { TAMANHOS_DA_PAGINA } from "../Utils/ordemDaLista";

interface PaginacaoProps {
  /** Diferencia os campos quando há duas listas na tela. */
  id: string;
  /** Plural do que a lista mostra, como "transações". */
  nome: string;
  total: number;
  pagina: number;
  onPagina: (pagina: number) => void;
  porPagina: number;
  onPorPagina: (quantidade: number) => void;
}

const CLASSE_BOTAO =
  "botao-contorno rounded-lg border border-borda px-3 py-2 text-sm font-semibold text-texto hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-40 transition";

/** Rodapé de uma lista: o que está na tela, quantos por página e a troca de página. */
export function Paginacao({ id, nome, total, pagina, onPagina, porPagina, onPorPagina }: PaginacaoProps) {
  // Tudo cabe na menor página: não há o que trocar.
  if (total <= TAMANHOS_DA_PAGINA[0]) return null;
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 lg:flex-row">
      <p className="text-sm text-texto-suave">
        Mostrando {(pagina - 1) * porPagina + 1}–{Math.min(pagina * porPagina, total)} de {total} {nome}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <label htmlFor={`por-pagina-${id}`} className="text-sm text-texto-suave">
            Por página
          </label>
          <select
            id={`por-pagina-${id}`}
            value={porPagina}
            onChange={(e) => onPorPagina(Number(e.target.value))}
            className="rounded-lg border border-borda bg-superficie px-2 py-2 text-sm font-semibold text-texto outline-none focus:border-tinta focus:ring-4 focus:ring-tinta/15"
          >
            {TAMANHOS_DA_PAGINA.map((tamanho) => (
              <option key={tamanho} value={tamanho}>
                {tamanho}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => onPagina(pagina - 1)} disabled={pagina === 1} className={CLASSE_BOTAO}>
            Anterior
          </button>
          <span className="min-w-20 text-center text-sm text-texto-suave">
            Página {pagina} de {paginas}
          </span>
          <button type="button" onClick={() => onPagina(pagina + 1)} disabled={pagina >= paginas} className={CLASSE_BOTAO}>
            Próxima
          </button>
        </div>
      </div>
    </div>
  );
}
