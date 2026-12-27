import type { ReactNode } from "react";

export interface ItemQueAcende {
  id: string;
  icone: ReactNode;
  titulo: string;
  descricao: string;
  feito?: boolean;
}

interface ItensQueAcendemProps {
  itens: ItemQueAcende[];
  escolhido: string;
  onEscolher: (id: string) => void;
  /** Para a lista direto no fundo azul do site, e não dentro de um card. */
  sobreOFundo?: boolean;
}

/** Lista em que o item escolhido acende a parte dele num exemplo ao lado. Baseada no features-22 do React Bits Pro. */
export function ItensQueAcendem({ itens, escolhido, onEscolher, sobreOFundo = false }: ItensQueAcendemProps) {
  const apagado = sobreOFundo ? "border-white/20 bg-abismo/50 text-white hover:bg-abismo/70" : "border-transparent bg-espuma text-texto hover:border-borda";
  const aceso = sobreOFundo ? "border-barra-tinta bg-superficie text-texto shadow-lg ring-1 ring-barra-tinta" : "border-tinta bg-tinta/10 text-texto";

  return (
    <ul className="space-y-2">
      {itens.map(({ id, icone, titulo, descricao, feito = false }) => {
        const acende = id === escolhido;
        const suave = sobreOFundo && !acende ? "text-white" : "text-texto-suave";
        return (
          <li key={id}>
            <button
              type="button"
              aria-pressed={acende}
              onClick={() => onEscolher(id)}
              className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition focus:outline-none focus-visible:ring-4 ${
                sobreOFundo ? "focus-visible:ring-white/60" : "focus-visible:ring-tinta/30"
              } ${acende ? aceso : apagado}`}
            >
              <span className={`mt-0.5 shrink-0 ${acende ? "text-tinta" : suave}`}>{icone}</span>
              <span className="min-w-0">
                <span className="block text-sm font-bold">
                  {titulo}
                  {feito && <span className="ml-2 font-semibold text-receita">Feito</span>}
                </span>
                <span className={`block text-sm ${suave}`}>{descricao}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
