import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

export interface ItemDoMenu {
  rotulo: string;
  /** Endereço do site; sem ele, o item é um botão. */
  para?: string;
  /** Sem `para` nem `onAbrir`, o item aparece desligado. */
  onAbrir?: () => void;
}

interface MenuSuspensoProps {
  rotulo: string;
  /** O que aparece dentro do botão. */
  children: ReactNode;
  classeDoBotao: string;
  itens: ItemDoMenu[];
}

const CLASSE_ITEM =
  "flex min-h-10 w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium transition hover:bg-espuma focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta disabled:cursor-not-allowed disabled:opacity-50";

/** Botão que abre uma lista curta. Fecha com Esc, com um clique fora, ao sair com o Tab ou ao escolher. */
export function MenuSuspenso({ rotulo, children, classeDoBotao, itens }: MenuSuspensoProps) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const gatilho = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const aoSair = (evento: PointerEvent | FocusEvent) => {
      if (!caixa.current?.contains(evento.target as Node)) setAberto(false);
    };
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key !== "Escape") return;
      setAberto(false);
      gatilho.current?.focus();
    };
    document.addEventListener("pointerdown", aoSair);
    document.addEventListener("focusin", aoSair);
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("pointerdown", aoSair);
      document.removeEventListener("focusin", aoSair);
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [aberto]);

  return (
    <div ref={caixa} className="relative">
      <button
        ref={gatilho}
        type="button"
        aria-label={rotulo}
        title={rotulo}
        aria-expanded={aberto}
        onClick={() => setAberto(!aberto)}
        className={`alvo-toque focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta-clara/60 ${classeDoBotao}`}
      >
        {children}
      </button>
      {aberto && (
        <ul className="absolute right-0 z-40 mt-2 w-52 rounded-xl bg-superficie p-1.5 text-texto shadow-xl shadow-abismo/50 ring-1 ring-borda/60">
          {itens.map(({ rotulo: nome, para, onAbrir }) => (
            <li key={nome}>
              {para ? (
                <Link to={para} onClick={() => setAberto(false)} className={CLASSE_ITEM}>
                  {nome}
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={!onAbrir}
                  onClick={() => {
                    setAberto(false);
                    // O item some: se ele abrir uma janela, é para o botão que o foco volta depois.
                    gatilho.current?.focus();
                    onAbrir?.();
                  }}
                  className={CLASSE_ITEM}
                >
                  {nome}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
