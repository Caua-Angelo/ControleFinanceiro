import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { animacoesLigadas } from "../Utils/animacoes";

const OPCOES: KeyframeAnimationOptions = { duration: 700, easing: "cubic-bezier(0.215, 0.61, 0.355, 1)" };
// Na impressão o que ainda não entrou na tela também aparece.
const ESCONDIDO = ["opacity-0", "print:opacity-100"];

interface EntradaProps {
  children: ReactNode;
  className?: string;
  /** O conteúdo ainda vai mudar de tamanho quando os dados chegarem: aparece aos poucos mesmo já estando na tela, para o ajuste não parecer um pulo. */
  carregando?: boolean;
}

/**
 * O conteúdo sobe quando entra na tela, uma vez só. O que já está nela ao abrir sobe visível; o resto aparece aos poucos.
 * É o efeito Animated Content do React Bits com a animação do próprio navegador, que não deixa `transform` no fim: com ele,
 * as listas abertas ficariam atrás do card de baixo.
 */
export function Entrada({ children, className = "", carregando = false }: EntradaProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Vale o de quando o card foi montado: a chegada dos dados não repete a entrada.
  const [semDados] = useState(carregando);

  useLayoutEffect(() => {
    const elemento = ref.current;
    if (!elemento || !animacoesLigadas()) return;

    // Invisível no começo, o texto que já está pronto só contaria como mostrado no fim da animação.
    const { top, bottom } = elemento.getBoundingClientRect();
    if (!semDados && top < window.innerHeight && bottom > 0) {
      elemento.animate?.([{ transform: "translateY(40px)" }, { transform: "none" }], OPCOES);
      return;
    }

    elemento.classList.add(...ESCONDIDO);
    const observador = new IntersectionObserver((entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting)) return;
      observador.disconnect();
      elemento.classList.remove(...ESCONDIDO);
      elemento.animate?.(
        [
          { opacity: 0, transform: "translateY(40px)" },
          { opacity: 1, transform: "none" },
        ],
        OPCOES,
      );
    });
    observador.observe(elemento);

    return () => {
      observador.disconnect();
      elemento.classList.remove(...ESCONDIDO);
    };
  }, [semDados]);

  return (
    <div ref={ref} className={`min-w-0 ${className}`}>
      {children}
    </div>
  );
}
