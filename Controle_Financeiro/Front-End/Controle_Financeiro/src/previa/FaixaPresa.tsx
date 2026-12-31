import { useEffect, useRef, useState, type ReactNode } from "react";

import { RegiaoEscura } from "../theme/RegiaoEscura";

/** Linha do mês. Com `presa`, ela para embaixo do cabeçalho ao rolar e só então ganha fundo. */
export function FaixaPresa({ presa, className, children }: { presa: boolean; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [parada, setParada] = useState(false);
  useEffect(() => {
    if (!presa) return;
    const medir = () => {
      const faixa = ref.current?.firstElementChild;
      if (faixa) setParada(scrollY > 0 && faixa.getBoundingClientRect().top <= parseFloat(getComputedStyle(faixa).top) + 0.5);
    };
    medir();
    addEventListener("scroll", medir, { passive: true });
    addEventListener("resize", medir);
    return () => { removeEventListener("scroll", medir); removeEventListener("resize", medir); };
  }, [presa]);
  return (
    <div ref={ref} className="contents">
      <RegiaoEscura data-testid="faixa-do-mes" data-parada={presa && parada} className={`z-30 text-texto ${presa ? "faixa-presa sticky top-0 py-2.5 xl:top-[68px]" : "relative"} ${className}`}>
        {children}
      </RegiaoEscura>
    </div>
  );
}
