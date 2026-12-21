import type { ReactNode } from "react";

const iconeEditar = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

const iconeExcluir = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
  </svg>
);

const ICONES = { editar: iconeEditar, excluir: iconeExcluir } as const;

// Ações das listas (Editar, Excluir, Ver parcelas): contorno e fundo branco.
// O fundo roxo cheio fica só para a ação principal de cada tela.
export const CLASSE_ACAO =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-tinta bg-white px-3 text-sm font-medium text-tinta transition hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-50";
export const CLASSE_ACAO_PERIGO =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-despesa bg-white px-3 text-sm font-medium text-despesa transition hover:bg-despesa/5 disabled:cursor-not-allowed disabled:opacity-50";
interface ButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
  variant?: "primary" | "acao" | "acaoPerigo" | "saveModal" | "cancelModal" | "paginacao";
  icone?: keyof typeof ICONES;
  // Props específicas para paginação
  totalPaginas?: number;
  paginaAtual?: number;
  setPaginaAtual?: (pagina: number) => void;
  disabled?: boolean;
}

export function Button({ label, onClick, className = "", variant = "primary", icone, totalPaginas, paginaAtual, setPaginaAtual, disabled }: ButtonProps) {
  const iconeDoBotao: ReactNode = icone ? ICONES[icone] : null;

  if (variant === "acao" || variant === "acaoPerigo") {
    return (
      <button type="button" onClick={onClick} disabled={disabled} className={`${variant === "acao" ? CLASSE_ACAO : CLASSE_ACAO_PERIGO} ${className}`}>
        {iconeDoBotao}
        {label}
      </button>
    );
  }

  const variantClass =
    {
      primary: "bg-tinta hover:bg-tinta-escura w-full h-11",
      saveModal: "px-4 py-2 bg-tinta text-white rounded hover:bg-tinta-escura",
      cancelModal: "px-4 py-2 bg-borda text-abismo rounded hover:bg-espuma",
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
              className={`alvo-toque px-3 py-1 rounded ${paginaAtual === pagina ? "bg-tinta text-white" : "bg-espuma hover:bg-borda text-abismo"}`}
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
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-1 text-white rounded transition ${variantClass} ${className} ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      {iconeDoBotao}
      {label}
    </button>
  );
}
