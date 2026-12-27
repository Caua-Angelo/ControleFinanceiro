import { useRef, type KeyboardEvent, type ReactNode } from "react";

import { idDaAba, idDoPainel } from "../Utils/resumo";
import { Entrada } from "./Entrada";

export interface Secao<T extends string = string> {
  id: T;
  titulo: string;
  /** Nome que cabe embaixo do ícone no celular. */
  curto: string;
  resumo: string;
  icone: ReactNode;
  conteudo: ReactNode;
}

interface SecoesEmAbasProps<T extends string> {
  secoes: Secao<T>[];
  ativa: T;
  onTrocar: (id: T) => void;
  rotulo: string;
  /** O que fica em cima da lista. */
  topo?: ReactNode;
}

/**
 * Lista de cards à esquerda e a seção escolhida à direita (ideia do Features 4, do React Bits). No celular, a lista vira uma fila de ícones.
 * Não troca sozinha: a pessoa pode estar no meio de um formulário. As seções escondidas continuam montadas, para não perder o que foi digitado.
 */
export function SecoesEmAbas<T extends string>({ secoes, ativa, onTrocar, rotulo, topo }: SecoesEmAbasProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function aoTeclar(evento: KeyboardEvent, indice: number) {
    const ultimo = secoes.length - 1;
    const seguinte = indice === ultimo ? 0 : indice + 1;
    const anterior = indice === 0 ? ultimo : indice - 1;
    // A lista fica em pé no computador e deitada no celular: valem as setas das duas direções.
    const destinos: Record<string, number> = { ArrowDown: seguinte, ArrowRight: seguinte, ArrowUp: anterior, ArrowLeft: anterior, Home: 0, End: ultimo };
    const destino = destinos[evento.key];
    if (destino === undefined) return;
    evento.preventDefault();
    onTrocar(secoes[destino].id);
    refs.current[destino]?.focus();
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-4 lg:grid-cols-[22rem_1fr] lg:gap-6 lg:pt-6">
      <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
        {topo}
        <div role="tablist" aria-label={rotulo} className="flex gap-1.5 lg:flex-col lg:gap-3">
          {secoes.map(({ id, titulo, curto, resumo, icone }, indice) => {
            const escolhida = id === ativa;
            return (
              <button
                key={id}
                ref={(el) => {
                  refs.current[indice] = el;
                }}
                id={idDaAba(id)}
                type="button"
                role="tab"
                aria-label={titulo}
                aria-selected={escolhida}
                aria-controls={idDoPainel(id)}
                tabIndex={escolhida ? 0 : -1}
                onClick={() => onTrocar(id)}
                onKeyDown={(evento) => aoTeclar(evento, indice)}
                className={`flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-2xl border px-1 py-2.5 text-center transition-colors duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta-clara lg:flex-none lg:flex-row lg:items-start lg:gap-4 lg:p-4 lg:text-left ${
                  escolhida ? "border-borda bg-superficie text-texto shadow-lg shadow-abismo/25" : "border-white/20 bg-abismo text-white hover:border-tinta-clara"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${escolhida ? "bg-tinta text-white" : "bg-white/10 text-white"}`}
                >
                  {icone}
                </span>
                <span className="min-w-0 max-w-full">
                  <span className="block text-xs font-semibold max-[359px]:text-[10px] lg:hidden">{curto}</span>
                  <span className="hidden text-base font-semibold lg:block">{titulo}</span>
                  <span className={`mt-0.5 hidden text-sm lg:block ${escolhida ? "text-texto-suave" : "text-white"}`}>{resumo}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0">
        {secoes.map(({ id, conteudo }) => (
          <div key={id} id={idDoPainel(id)} role="tabpanel" aria-labelledby={idDaAba(id)} hidden={id !== ativa}>
            <Entrada>{conteudo}</Entrada>
          </div>
        ))}
      </div>
    </div>
  );
}
