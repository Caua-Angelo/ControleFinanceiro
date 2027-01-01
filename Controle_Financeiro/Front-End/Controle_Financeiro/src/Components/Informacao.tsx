import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const MARGEM = 12;

/** O desenho do "i", também para o campo que já abre a própria explicação. */
export function IconeInformacao() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0 fill-none stroke-current" strokeWidth="1.4" strokeLinecap="round">
      <circle cx="8" cy="8" r="6.8" />
      <path d="M8 7.4v3.8M8 4.8v.1" />
    </svg>
  );
}

interface InformacaoProps {
  /** O que ele explica, para leitor de tela. */
  sobre: string;
  /** Para um campo também ser descrito pela explicação, com `aria-describedby`. */
  id?: string;
  children: ReactNode;
}

/**
 * "i" que explica o que está ao lado, no mouse, no toque ou no teclado. É o padrão do site para explicações:
 * elas não ficam escritas na tela.
 */
export function Informacao({ sobre, id, children }: InformacaoProps) {
  const idPadrao = useId();
  const idDoBalao = id ?? idPadrao;
  const caixa = useRef<HTMLSpanElement>(null);
  const balao = useRef<HTMLSpanElement>(null);
  const [aberto, setAberto] = useState(false);

  useLayoutEffect(() => {
    const elemento = balao.current;
    if (!aberto || !elemento) return;
    // Na camada de cima do navegador, nenhuma janela nem card corta o balão.
    if (elemento.showPopover) {
      elemento.popover = "manual";
      elemento.showPopover();
    }
    const icone = caixa.current!.getBoundingClientRect();
    const { offsetWidth: largura, offsetHeight: altura } = elemento;
    const ultimo = document.documentElement.clientWidth - largura - MARGEM;
    elemento.style.left = `${Math.max(MARGEM, Math.min(icone.left + icone.width / 2 - largura / 2, ultimo))}px`;
    // Em cima, para não cobrir o número explicado. Sem espaço, embaixo.
    elemento.style.top = `${icone.top - altura >= MARGEM ? icone.top - altura : icone.bottom}px`;
    return () => elemento.hidePopover?.();
  }, [aberto]);

  useEffect(() => {
    if (!aberto) return;
    const fechar = () => setAberto(false);
    // No Safari do iPhone, tocar fora não tira o foco do botão.
    const fora = (evento: PointerEvent) => !caixa.current?.contains(evento.target as Node) && fechar();
    const tecla = (evento: KeyboardEvent) => {
      if (evento.key !== "Escape") return;
      // O Esc fecha só o balão, e não a janela em que ele está.
      evento.stopPropagation();
      fechar();
    };
    document.addEventListener("pointerdown", fora);
    window.addEventListener("keydown", tecla, true);
    window.addEventListener("scroll", fechar, true);
    return () => {
      document.removeEventListener("pointerdown", fora);
      window.removeEventListener("keydown", tecla, true);
      window.removeEventListener("scroll", fechar, true);
    };
  }, [aberto]);

  return (
    <span
      ref={caixa}
      role="presentation"
      className="inline-flex shrink-0 align-middle"
      onPointerEnter={(evento) => evento.pointerType === "mouse" && setAberto(true)}
      onPointerLeave={(evento) => evento.pointerType === "mouse" && setAberto(false)}
    >
      <button
        type="button"
        aria-label={`Sobre ${sobre}`}
        aria-describedby={idDoBalao}
        onClick={() => setAberto(true)}
        onFocus={() => setAberto(true)}
        onBlur={() => setAberto(false)}
        className="alvo-toque grid size-5 cursor-help place-items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
      >
        <IconeInformacao />
      </button>
      <span ref={balao} id={idDoBalao} role="tooltip" hidden={!aberto} className="fixed inset-auto m-0 w-64 border-0 bg-transparent p-0 py-1.5">
        <span className="block rounded-xl bg-balao px-4 py-3 text-left text-sm leading-relaxed font-normal tracking-normal whitespace-normal text-white normal-case shadow-lg ring-1 shadow-abismo/50 ring-white/20">{children}</span>
      </span>
    </span>
  );
}
