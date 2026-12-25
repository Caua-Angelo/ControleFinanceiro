import { useRef, type KeyboardEvent } from "react";

import { idDaAba, idDoPainel } from "../Utils/resumo";

export interface AbaResumo<T extends string = string> {
  id: T;
  rotulo: string;
}

interface AbasResumoProps<T extends string> {
  abas: AbaResumo<T>[];
  ativa: T;
  onTrocar: (id: T) => void;
  rotulo?: string;
}


/**
 * Abas do Resumo (padrão WAI-ARIA, ativação automática): setas esquerda/direita trocam de aba,
 * Home e End vão para a primeira e a última. Só a aba ativa entra na ordem do Tab.
 */
export function AbasResumo<T extends string>({ abas, ativa, onTrocar, rotulo = "Seções do resumo" }: AbasResumoProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function irPara(indice: number) {
    const total = abas.length;
    const destino = ((indice % total) + total) % total;
    onTrocar(abas[destino].id);
    refs.current[destino]?.focus();
  }

  function aoTeclar(evento: KeyboardEvent<HTMLButtonElement>, indice: number) {
    const acoes: Record<string, () => void> = {
      ArrowRight: () => irPara(indice + 1),
      ArrowLeft: () => irPara(indice - 1),
      Home: () => irPara(0),
      End: () => irPara(abas.length - 1),
    };
    const acao = acoes[evento.key];
    if (!acao) return;
    evento.preventDefault();
    acao();
  }

  return (
    <div role="tablist" aria-label={rotulo} className="flex flex-wrap gap-1 rounded-xl bg-espuma p-1 sm:w-fit sm:flex-nowrap">
      {abas.map((aba, indice) => {
        const selecionada = aba.id === ativa;
        return (
          <button
            key={aba.id}
            ref={(el) => {
              refs.current[indice] = el;
            }}
            id={idDaAba(aba.id)}
            type="button"
            role="tab"
            aria-selected={selecionada}
            aria-controls={idDoPainel(aba.id)}
            tabIndex={selecionada ? 0 : -1}
            onClick={() => onTrocar(aba.id)}
            onKeyDown={(evento) => aoTeclar(evento, indice)}
            className={`flex-1 basis-[45%] whitespace-nowrap rounded-lg px-2 py-2 text-[13px] font-semibold sm:flex-none sm:basis-auto sm:text-sm transition focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30 sm:px-4 ${
              selecionada ? "bg-abismo text-white shadow-sm" : "text-texto-suave hover:bg-white hover:text-abismo"
            }`}
          >
            {aba.rotulo}
          </button>
        );
      })}
    </div>
  );
}
