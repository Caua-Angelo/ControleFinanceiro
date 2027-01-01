import type { ReactNode } from "react";
import { Informacao } from "./Informacao";

interface CardSecaoProps {
  titulo: ReactNode;
  sobretitulo?: ReactNode;
  descricao?: ReactNode;
  /** Explicação do card, que só aparece no "i" ao lado do título. */
  informacao?: string;
  acoes?: ReactNode;
  /** Ícone do selo ao lado do título, para cada card ter a sua identidade. */
  icone?: ReactNode;
  /**
   * clara: fundo branco (padrão).
   * escura: cabeçalho em degradê abismo → oceano (Fatura do mês).
   * formulario: faixa roxa (tinta) no topo, para os cards de cadastro.
   */
  variante?: "clara" | "escura" | "formulario";
  className?: string;
  children?: ReactNode;
}

// Sombra mais forte que a padrão, para o card se destacar do fundo azul.
const SOMBRA = "shadow-lg shadow-abismo/25";

// Card padrão das telas logadas: cabeçalho com selo, sobretítulo, título, descrição e ações.
export function CardSecao({ titulo, sobretitulo, descricao, informacao, acoes, icone, variante = "clara", className = "", children }: CardSecaoProps) {
  const escura = variante === "escura";

  const cabecalho = (
    <div data-testid="cabecalho-card" className={`flex flex-wrap items-start justify-between gap-x-4 gap-y-3 ${escura ? "" : "mb-4"}`}>
      <div className="flex min-w-0 items-start gap-3">
        {icone && (
          <span
            data-testid="selo-card"
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              escura ? "bg-white/10 text-white" : "bg-tinta/10 text-tinta"
            }`}
          >
            {icone}
          </span>
        )}
        <div className="min-w-0">
          {sobretitulo && (
            <p className={`text-[11px] font-bold uppercase tracking-[0.16em] ${escura ? "text-white" : "text-tinta"}`}>{sobretitulo}</p>
          )}
          <div className={`flex items-center gap-1 ${escura ? "text-white" : "text-texto-suave"}`}>
            <h2 className={`titulo-degrade text-xl font-bold tracking-tight sm:text-2xl ${escura ? "degrade-claro" : ""}`}>{titulo}</h2>
            {informacao && <Informacao sobre={typeof titulo === "string" ? titulo : "este card"}>{informacao}</Informacao>}
          </div>
          {descricao && <p className={`mt-0.5 text-sm ${escura ? "text-white/70" : "text-texto-suave"}`}>{descricao}</p>}
        </div>
      </div>
      {acoes && <div className="flex flex-wrap items-end gap-2">{acoes}</div>}
    </div>
  );

  if (escura) {
    // overflow-clip, e não hidden, para o que há dentro poder ficar preso no topo da tela (sticky).
    return (
      <section data-variante="escura" className={`flex flex-col overflow-clip rounded-2xl bg-superficie ${SOMBRA} ${className}`}>
        <div className="bg-linear-to-br from-abismo to-oceano px-4 py-3 sm:px-6">{cabecalho}</div>
        <div className="min-h-0 flex-1 p-4 sm:p-6">{children}</div>
      </section>
    );
  }

  const faixa = variante === "formulario" ? "border-t-4 border-t-tinta" : "";

  return (
    <section data-variante={variante} className={`flex flex-col rounded-2xl bg-superficie p-4 sm:p-6 ${faixa} ${SOMBRA} ${className}`}>
      {cabecalho}
      {children}
    </section>
  );
}
