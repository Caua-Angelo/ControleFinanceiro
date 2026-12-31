import { useEffect, useRef, useState, type ReactNode } from "react";

export interface ItemDoMenu { rotulo: string; onAbrir?: () => void }

/** Botão que abre uma lista curta. Fecha com Esc, com um clique fora ou ao escolher. */
export function MenuSuspenso({ rotulo, botao, classeDoBotao, itens }: { rotulo: string; botao: ReactNode; classeDoBotao: string; itens: ItemDoMenu[] }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const gatilho = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => !caixa.current?.contains(e.target as Node) && setAberto(false);
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAberto(false);
      gatilho.current?.focus();
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", tecla);
    return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("keydown", tecla); };
  }, [aberto]);
  return (
    <div ref={caixa} className="relative">
      <button ref={gatilho} type="button" aria-label={rotulo} title={rotulo} aria-expanded={aberto} onClick={() => setAberto(!aberto)} className={`alvo-toque focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/40 ${classeDoBotao}`}>
        {botao}
      </button>
      {aberto && (
        <div className="absolute right-0 z-40 mt-2 w-52 rounded-xl bg-superficie p-1.5 text-texto shadow-xl shadow-abismo/50 ring-1 ring-borda/60">
          {itens.map(({ rotulo: nome, onAbrir }) => (
            <button key={nome} type="button" disabled={!onAbrir} onClick={() => { setAberto(false); onAbrir?.(); }} className="block min-h-10 w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition hover:bg-espuma focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta disabled:opacity-50">
              {nome}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MenuDeAcoes({ itens }: { itens: ItemDoMenu[] }) {
  return <MenuSuspenso rotulo="Mais ações" itens={itens} botao={<span aria-hidden="true">⋯</span>} classeDoBotao="flex size-9 items-center justify-center rounded-lg bg-espuma text-xl leading-none font-bold text-texto transition hover:bg-borda/60" />;
}

const PILULAS = [["todos", "Todos"], ["1", "Receitas"], ["2", "Despesas"], ["3", "Investimentos"], ["cartao", "Cartão"]] as const;

/** O filtro de tipo único da página, no lugar da lista do topo e das opções do calendário. */
export function FiltroUnico({ valor, onTrocar, comCartao, rola }: { rola: boolean; valor: string; onTrocar: (valor: string) => void; comCartao: boolean }) {
  return (
    <div role="group" aria-label="Filtrar a página por tipo" className={`flex min-w-0 gap-1.5 [&>button]:shrink-0 ${rola ? "max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:overflow-x-auto max-sm:px-4 max-sm:py-1 max-sm:[scrollbar-width:none] sm:flex-wrap sm:max-xl:gap-1 sm:max-xl:[&>button]:px-2.5 sm:max-xl:[&>button]:text-xs" : "flex-wrap"}`}>
      {PILULAS.filter(([id]) => comCartao || id !== "cartao").map(([id, nome]) => (
        <button key={id} type="button" aria-pressed={valor === id} onClick={() => onTrocar(id)} className={`alvo-toque rounded-full px-3 py-1.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/40 ${valor === id ? "bg-marcado text-white" : "bg-espuma/50 text-texto hover:bg-espuma"}`}>
          {nome}
        </button>
      ))}
    </div>
  );
}
