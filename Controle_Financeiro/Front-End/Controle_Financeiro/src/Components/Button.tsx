import { ICONES } from "./iconesAcao";

// Ações das listas (Editar e Excluir): contorno e fundo branco.
// O fundo roxo cheio fica só para a ação principal de cada tela.
export const CLASSE_ACAO =
  "botao-contorno inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-tinta bg-superficie px-3 text-sm font-medium text-tinta transition hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-50";
export const CLASSE_ACAO_PERIGO =
  "botao-contorno [--contorno:var(--color-despesa)] inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-despesa bg-superficie px-3 text-sm font-medium text-despesa transition hover:bg-despesa/5 disabled:cursor-not-allowed disabled:opacity-50";
/** Ação de um card sem contorno: só um fundo roxo leve. */
export const CLASSE_ACAO_SUAVE =
  "botao-contorno alvo-toque inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-barra-tinta/15 px-3 text-sm font-semibold text-tinta-escura transition hover:bg-barra-tinta/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta disabled:cursor-not-allowed disabled:opacity-50";
interface ButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
  variant: "acao" | "acaoPerigo" | "acaoSuave";
  icone?: keyof typeof ICONES;
  disabled?: boolean;
}

const CLASSES = { acao: CLASSE_ACAO, acaoPerigo: CLASSE_ACAO_PERIGO, acaoSuave: CLASSE_ACAO_SUAVE };

/** Ação de um item da lista ou de um card. A ação principal de uma tela usa BOTAO_PRINCIPAL, em `pecas.ts`. */
export function Button({ label, onClick, className = "", variant, icone, disabled }: ButtonProps) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${CLASSES[variant]} ${className}`}>
      {icone && ICONES[icone]}
      {label}
    </button>
  );
}
