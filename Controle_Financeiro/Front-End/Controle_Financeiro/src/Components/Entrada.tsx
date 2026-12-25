import { useLayoutEffect, useRef, type ReactNode } from "react";

import { animacoesLigadas } from "../Utils/animacoes";

const DURACAO = 700;
// Na impressão o que ainda não entrou na tela também aparece.
const ESCONDIDO = ["opacity-0", "print:opacity-100"];

/**
 * O conteúdo sobe e aparece quando entra na tela, uma vez só. É o efeito Animated Content do React Bits com a animação do
 * próprio navegador, que não deixa `transform` no fim: com ele, as listas abertas ficariam atrás do card de baixo.
 */
export function Entrada({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const elemento = ref.current;
    if (!elemento || !animacoesLigadas()) return;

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
        { duration: DURACAO, easing: "cubic-bezier(0.215, 0.61, 0.355, 1)" },
      );
    });
    observador.observe(elemento);

    return () => {
      observador.disconnect();
      elemento.classList.remove(...ESCONDIDO);
    };
  }, []);

  return (
    <div ref={ref} className={`min-w-0 ${className}`}>
      {children}
    </div>
  );
}
