import { Informacao } from "./Informacao";

/** Categoria de receita usada antes da devolução para o dinheiro que voltava. Continua existindo, com um aviso. */
export const CATEGORIA_REEMBOLSOS = "Reembolsos";

interface CaixaDevolucaoProps {
  marcada: boolean;
  /** A despesa é no cartão: a devolução abate a fatura. */
  noCartao: boolean;
  onMudar: (marcada: boolean) => void;
  /** Para não repetir o id quando há duas caixas na tela. */
  id?: string;
}

/** Caixa "Dinheiro devolvido" da despesa, no mesmo desenho de "Repetir todo mês". A explicação fica no "i". */
export function CaixaDevolucao({ marcada, noCartao, onMudar, id = "devolucao" }: CaixaDevolucaoProps) {
  return (
    <div className={`md:col-span-2 rounded-2xl border p-4 transition ${marcada ? "border-receita bg-receita/5" : "border-borda bg-superficie"}`}>
      <div className="flex items-center gap-1 text-texto-suave">
        <label className="flex flex-1 cursor-pointer items-center justify-between gap-4">
          <span className="text-sm font-semibold text-texto">Dinheiro devolvido (estorno ou reembolso)</span>
          <input
            id={id}
            type="checkbox"
            role="switch"
            checked={marcada}
            onChange={(e) => onMudar(e.target.checked)}
            aria-describedby={`ajuda-${id}`}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className="relative h-6 w-11 shrink-0 rounded-full bg-borda transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-receita peer-checked:after:translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-tinta peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-superficie"
          />
        </label>
        <Informacao sobre="Dinheiro devolvido" id={`ajuda-${id}`}>
          {!marcada
            ? "Para o dinheiro de uma compra que voltou para você."
            : noCartao
              ? "Diminui os gastos da categoria e abate a fatura do cartão em que caiu."
              : "Diminui os gastos da categoria no mês em que o dinheiro voltou."}
        </Informacao>
      </div>
    </div>
  );
}

/** Aviso na receita de categoria "Reembolsos": o dinheiro de volta de uma compra lançada é devolução. */
export function AvisoReembolso() {
  return (
    <p data-testid="aviso-reembolso" className="mt-2 text-xs text-texto-suave">
      É o dinheiro de volta de uma compra que você lançou? Lance como despesa e marque “Dinheiro devolvido”: assim o gasto da categoria diminui.
    </p>
  );
}
