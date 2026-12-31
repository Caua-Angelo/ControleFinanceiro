import type { ReactNode } from "react";

import { ICONES } from "./iconesAcao";

// Ações das listas (Editar e Excluir): contorno e fundo branco.
// O fundo roxo cheio fica só para a ação principal de cada tela.
export const CLASSE_ACAO =
  "botao-contorno inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-tinta bg-superficie px-3 text-sm font-medium text-tinta transition hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-50";
export const CLASSE_ACAO_PERIGO =
  "botao-contorno [--contorno:var(--color-despesa)] inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-despesa bg-superficie px-3 text-sm font-medium text-despesa transition hover:bg-despesa/5 disabled:cursor-not-allowed disabled:opacity-50";
/** Ação de um card sem contorno: só um fundo roxo leve. */
export const CLASSE_ACAO_SUAVE =
  "botao-contorno alvo-toque inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-barra-tinta/15 px-3 text-sm font-semibold text-tinta-escura transition hover:bg-barra-tinta/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30 disabled:cursor-not-allowed disabled:opacity-50";
interface ButtonProps {
  label: string;
  /** Dispensado no botão que envia o formulário. */
  onClick?: () => void;
  tipo?: "button" | "submit";
  className?: string;
  variant?: "primary" | "acao" | "acaoPerigo" | "acaoSuave" | "saveModal" | "cancelModal" | "paginacao";
  icone?: keyof typeof ICONES;
  // Props específicas para paginação
  totalPaginas?: number;
  paginaAtual?: number;
  setPaginaAtual?: (pagina: number) => void;
  disabled?: boolean;
}

export function Button({ label, onClick, tipo = "button", className = "", variant = "primary", icone, totalPaginas, paginaAtual, setPaginaAtual, disabled }: ButtonProps) {
  const iconeDoBotao: ReactNode = icone ? ICONES[icone] : null;

  if (variant === "acao" || variant === "acaoPerigo" || variant === "acaoSuave") {
    return (
      <button type="button" onClick={onClick} disabled={disabled} className={`${{ acao: CLASSE_ACAO, acaoPerigo: CLASSE_ACAO_PERIGO, acaoSuave: CLASSE_ACAO_SUAVE }[variant]} ${className}`}>
        {iconeDoBotao}
        {label}
      </button>
    );
  }

  const variantClass =
    {
      primary: "botao-cheio bg-tinta text-white hover:bg-tinta-escura w-full h-11 transition",
      saveModal: "botao-cheio px-4 py-2 bg-tinta text-white rounded hover:bg-tinta-escura transition",
      cancelModal: "px-4 py-2 bg-borda text-texto rounded hover:bg-espuma",
      paginacao: "w-fit mx-auto",
    }[variant] ?? "";

  // Renderização especial para paginação
  if (variant === "paginacao" && totalPaginas && setPaginaAtual) {
    return (
      <div className={`flex justify-center  gap-2 mt-6 w-fit mx-auto  ${className}`}>
        {Array.from({ length: totalPaginas }).map((_, index) => {
          const pagina = index + 1;
          return (
            <button
              key={pagina}
              onClick={() => setPaginaAtual(pagina)}
              className={`alvo-toque px-3 py-1 rounded ${paginaAtual === pagina ? "bg-tinta text-white" : "bg-espuma hover:bg-borda text-texto"}`}
            >
              {pagina}
            </button>
          );
        })}
      </div>
    );
  }
  //retorno normal para os outros tipos de botão
  return (
    <button
      type={tipo}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-1 rounded transition ${variantClass} ${className} ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      {iconeDoBotao}
      {label}
    </button>
  );
}
