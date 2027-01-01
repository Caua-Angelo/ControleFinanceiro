import type { LimiteDoCartao as Limite } from "../Utils/limiteDoCartao";
import { formatarValor } from "../Utils/formatarValor";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { Informacao } from "./Informacao";

interface LimiteDoCartaoProps {
  cartaoNome: string;
  /** Nulo quando o cartão não tem limite informado. */
  limite: Limite | null;
  onInformar: () => void;
}

/** Limite, usado e disponível do cartão escolhido, com uma barra. Com os valores escondidos, a barra também some. */
export function LimiteDoCartao({ cartaoNome, limite, onInformar }: LimiteDoCartaoProps) {
  const { oculto } = useValoresVisiveis();

  if (!limite) {
    return (
      <div data-testid="limite-do-cartao" className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-borda px-3 py-2.5 text-sm">
        <p className="text-texto-suave">Sem limite informado para o {cartaoNome}.</p>
        <button type="button" onClick={onInformar} className="alvo-toque font-semibold text-tinta-escura hover:underline">
          Informar o limite
        </button>
      </div>
    );
  }

  const cheio = Math.min(100, (limite.usado / limite.limite) * 100);
  return (
    <div data-testid="limite-do-cartao" className="rounded-lg bg-espuma px-3 py-3 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <div className="flex items-center gap-1 text-texto-suave">
          <h4 className="font-bold text-texto">Limite do {cartaoNome}</h4>
          <Informacao sobre="o limite">Conta as compras lançadas aqui. Juros e anuidade não entram.</Informacao>
        </div>
        <span className="tabular-nums text-texto">{formatarValor(limite.limite, { oculto })}</span>
      </div>
      {!oculto && (
        <div aria-hidden="true" className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-borda">
          <div data-testid="barra-do-limite" className={`h-full rounded-full ${limite.passou > 0 ? "bg-despesa" : "bg-tinta"}`} style={{ width: `${cheio}%` }} />
        </div>
      )}
      <dl className="mt-2 grid grid-cols-2 gap-2">
        <div>
          <dt className="text-xs text-texto-suave">Usado</dt>
          <dd data-testid="limite-usado" className="font-semibold tabular-nums text-texto">{formatarValor(limite.usado, { oculto })}</dd>
        </div>
        <div className="text-right">
          <dt className="text-xs text-texto-suave">Disponível</dt>
          <dd data-testid="limite-disponivel" className="font-semibold tabular-nums text-texto">{formatarValor(limite.disponivel, { oculto })}</dd>
        </div>
      </dl>
      {limite.passou > 0 && (
        <p className="mt-2 font-semibold text-despesa">Passou {formatarValor(limite.passou, { oculto })} do limite.</p>
      )}
    </div>
  );
}
