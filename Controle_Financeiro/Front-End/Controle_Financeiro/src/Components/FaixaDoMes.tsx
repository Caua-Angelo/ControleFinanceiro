import { useEffect, useRef, useState, type ReactNode } from "react";

import { RegiaoEscura } from "../theme/RegiaoEscura";

/** Linha do mês e dos filtros. Ao rolar, ela para no topo (abaixo do cabeçalho, quando ele também está preso) e só então ganha fundo. */
export function FaixaDoMes({ className = "", children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [parada, setParada] = useState(false);

  useEffect(() => {
    const medir = () => {
      const faixa = ref.current;
      if (faixa) setParada(window.scrollY > 0 && faixa.getBoundingClientRect().top <= parseFloat(getComputedStyle(faixa).top) + 0.5);
    };
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      window.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
    };
  }, []);

  return (
    <div ref={ref} data-testid="faixa-do-mes" data-parada={parada} className="sticky top-0 z-30 -mt-2.5 mb-1.5 py-2.5 xl:top-17">
      {/* De ponta a ponta da janela, embora a faixa tenha a largura do conteúdo. Fica fora da região escura para ter a cor do cabeçalho nos dois modos. */}
      <span aria-hidden="true" className={`absolute inset-x-[calc(50%-50vw)] inset-y-0 -z-10 bg-abismo shadow-lg shadow-black/40 transition-opacity ${parada ? "" : "opacity-0"}`} />
      <RegiaoEscura className={`text-texto [&_button]:border-transparent ${className}`}>{children}</RegiaoEscura>
    </div>
  );
}
