import type { ReactNode } from "react";
import { Informacao } from "./Informacao";

interface CardSecaoProps {
  titulo: ReactNode;
  descricao?: ReactNode;
  /** Explicação do bloco, que só aparece no "i" ao lado do título. */
  informacao?: string;
  acoes?: ReactNode;
  /**
   * folha: direto na folha da página, sem caixa (padrão).
   * escura: o título fica numa faixa azul da largura da janela, que continua a do topo (Fatura do mês).
   * janela: caixa branca, para o que abre por cima da página.
   * formulario: como a janela, com uma faixa roxa em cima.
   */
  variante?: "folha" | "escura" | "janela" | "formulario";
  /** Título do tamanho dos vizinhos, na coluna da Visão geral. */
  menor?: boolean;
  className?: string;
  children?: ReactNode;
}

const JANELA = "rounded-2xl bg-superficie p-4 shadow-lg shadow-abismo/25 sm:p-6";
const CAIXA = { folha: "", escura: "", janela: JANELA, formulario: `${JANELA} border-t-4 border-t-tinta` };

/** Bloco das telas logadas: título, descrição e ações em cima do conteúdo. */
export function CardSecao({ titulo, descricao, informacao, acoes, variante = "folha", menor = false, className = "", children }: CardSecaoProps) {
  const escura = variante === "escura";

  return (
    <section data-variante={variante} className={`flex flex-col ${CAIXA[variante]} ${className}`}>
      <div
        data-testid="cabecalho-card"
        className={`flex flex-wrap items-start justify-between gap-x-4 gap-y-3 ${escura ? "faixa-larga -mt-4 mb-6 bg-abismo py-5 md:-mt-6" : "mb-4"}`}
      >
        <div className="min-w-0">
          <div className={`flex items-center gap-1 ${escura ? "text-white" : "text-texto-suave"}`}>
            <h2 className={`font-bold tracking-tight ${menor ? "text-lg" : "text-xl sm:text-2xl"} ${escura ? "text-white" : "text-texto"}`}>{titulo}</h2>
            {informacao && <Informacao sobre={typeof titulo === "string" ? titulo : "este bloco"}>{informacao}</Informacao>}
          </div>
          {descricao && <p className={`mt-0.5 text-sm ${escura ? "text-white/70" : "text-texto-suave"}`}>{descricao}</p>}
        </div>
        {acoes && <div className="flex flex-wrap items-end gap-2">{acoes}</div>}
      </div>
      {children}
    </section>
  );
}
