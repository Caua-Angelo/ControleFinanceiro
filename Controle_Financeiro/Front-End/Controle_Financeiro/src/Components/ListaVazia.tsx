import type { ReactNode } from "react";

interface ListaVaziaProps {
  /** Uma frase curta, sem ponto: "Nenhum cartão cadastrado". */
  titulo: string;
  /** O próximo passo, quando ajuda. */
  children?: ReactNode;
  className?: string;
}

/** No lugar de uma lista sem nada: a frase em destaque e o próximo passo, sem caixa em volta. */
export function ListaVazia({ titulo, children, className = "py-8" }: ListaVaziaProps) {
  return (
    <div data-testid="lista-vazia" className={`text-center text-sm ${className}`}>
      <p className="font-semibold text-texto">{titulo}</p>
      {children && <p className="mt-1 text-texto-suave">{children}</p>}
    </div>
  );
}
