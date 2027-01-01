import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const LARGURA = 256;
const MARGEM = 12;

/**
 * "i" que explica o que está ao lado, no mouse, no toque ou no teclado. É o padrão do site para explicações:
 * elas não ficam escritas na tela.
 */
export function Informacao({ sobre, children }: { /** O que ele explica, para leitor de tela. */ sobre: string; children: ReactNode }) {
  const id = useId();
  const caixa = useRef<HTMLSpanElement>(null);
  const [aberto, setAberto] = useState(false);
  const [desvio, setDesvio] = useState(0);

  useEffect(() => {
    if (!aberto) return;
    // No Safari do iPhone, tocar fora não tira o foco do botão.
    const fora = (evento: PointerEvent) => !caixa.current?.contains(evento.target as Node) && setAberto(false);
    const tecla = (evento: KeyboardEvent) => evento.key === "Escape" && setAberto(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  function abrir() {
    const { left, width } = caixa.current!.getBoundingClientRect();
    const inicio = left + width / 2 - LARGURA / 2;
    const ultimo = document.documentElement.clientWidth - LARGURA - MARGEM;
    // O balão fica no meio do "i", mas não sai da tela.
    setDesvio(Math.max(MARGEM, Math.min(inicio, ultimo)) - left);
    setAberto(true);
  }

  return (
    <span
      ref={caixa}
      role="presentation"
      className="relative inline-flex align-middle"
      onPointerEnter={(evento) => evento.pointerType === "mouse" && abrir()}
      onPointerLeave={(evento) => evento.pointerType === "mouse" && setAberto(false)}
    >
      <button
        type="button"
        aria-label={`Sobre ${sobre}`}
        aria-describedby={id}
        onClick={abrir}
        onFocus={abrir}
        onBlur={() => setAberto(false)}
        className="alvo-toque grid size-5 cursor-help place-items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-none stroke-current" strokeWidth="1.4" strokeLinecap="round">
          <circle cx="8" cy="8" r="6.8" />
          <path d="M8 7.4v3.8M8 4.8v.1" />
        </svg>
      </button>
      <span
        id={id}
        role="tooltip"
        hidden={!aberto}
        style={{ left: desvio, width: LARGURA }}
        className="absolute top-full z-50 pt-1.5"
      >
        <span className="block rounded-xl bg-balao px-4 py-3 text-left text-sm leading-relaxed font-normal tracking-normal whitespace-normal text-white normal-case shadow-lg ring-1 shadow-abismo/50 ring-white/20">{children}</span>
      </span>
    </span>
  );
}
