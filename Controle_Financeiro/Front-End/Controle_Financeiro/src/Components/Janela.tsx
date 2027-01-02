import { useId, type FormEvent, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";

import { Informacao } from "./Informacao";

/** O fundo de toda janela: azul com desfoque, sobre a página. */
export const FUNDO_DA_JANELA = "fixed inset-0 z-1000 flex justify-center overflow-y-auto bg-abismo/55 outline-none backdrop-blur-sm";

interface BotaoFecharProps {
  rotulo?: string;
  onFechar: () => void;
  desligado?: boolean;
  botaoRef?: Ref<HTMLButtonElement>;
}

/** O X no canto de toda janela. */
export function BotaoFechar({ rotulo = "Fechar", onFechar, desligado = false, botaoRef }: BotaoFecharProps) {
  return (
    <button
      ref={botaoRef}
      type="button"
      aria-label={rotulo}
      onClick={onFechar}
      disabled={desligado}
      className="alvo-toque absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta disabled:cursor-not-allowed disabled:opacity-40"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}

interface JanelaProps {
  /** A ref que vem do useDialogo. */
  dialogo: Ref<HTMLDivElement>;
  titulo: string;
  /** Sem ele, é uma pergunta de confirmação: título menor e sem o X, porque já tem o botão de desistir. */
  onFechar?: () => void;
  rotuloFechar?: string;
  /** Salvando ou enviando: o X espera. */
  ocupado?: boolean;
  /** Explicação da janela, no "i" ao lado do título. */
  informacao?: ReactNode;
  /** O que o "i" explica, para o leitor de tela: "os limites". */
  sobre?: string;
  /** Algo mais na linha do título. */
  aoLado?: ReactNode;
  /** Com ele, o conteúdo é um formulário. */
  onEnviar?: () => void;
  /** Cada mudança dos campos do formulário. */
  onMudar?: (evento: FormEvent<HTMLElement>) => void;
  largura?: string;
  className?: string;
  /** Id do texto que o leitor de tela lê ao abrir. */
  descritaPor?: string;
  papel?: "dialog" | "alertdialog";
  testid?: string;
  /** A pergunta de descartar, que vem do useDialogo. */
  confirmacao?: ReactNode;
  children: ReactNode;
}

/** Toda janela do site: o mesmo fundo, canto, título e X. O comportamento (foco, Esc, clique fora) é do useDialogo. */
export function Janela({
  dialogo,
  titulo,
  onFechar,
  rotuloFechar,
  ocupado = false,
  informacao,
  sobre = "a janela",
  aoLado,
  onEnviar,
  onMudar,
  largura = "max-w-md",
  className = "",
  descritaPor,
  papel = "dialog",
  testid,
  confirmacao,
  children,
}: JanelaProps) {
  const idDoTitulo = useId();
  const caixa = `relative my-auto max-h-[92vh] w-full overflow-y-auto rounded-2xl bg-superficie p-5 text-sm text-texto shadow-2xl sm:p-7 ${largura} ${className}`;
  const conteudo = (
    <>
      {onFechar && <BotaoFechar rotulo={rotuloFechar} onFechar={onFechar} desligado={ocupado} />}
      <div className={`flex flex-wrap items-center gap-x-1 gap-y-2 text-texto-suave ${onFechar ? "mb-5 pr-10" : "mb-3"}`}>
        {/* O "i" fica ao lado do título mesmo quando ele ocupa duas linhas. */}
        <div className="flex min-w-0 items-center gap-1">
          <h2 id={idDoTitulo} className={`min-w-0 font-bold tracking-tight text-texto wrap-anywhere ${onFechar ? "text-2xl" : "text-xl"}`}>
            {titulo}
          </h2>
          {informacao && <Informacao sobre={sobre}>{informacao}</Informacao>}
        </div>
        {aoLado}
      </div>
      {children}
    </>
  );

  return createPortal(
    <div
      ref={dialogo}
      data-testid={testid}
      tabIndex={-1}
      role={papel}
      aria-modal="true"
      aria-labelledby={idDoTitulo}
      aria-describedby={descritaPor}
      className={`${FUNDO_DA_JANELA} p-3 sm:p-5`}
    >
      {onEnviar ? (
        <form
          noValidate
          onChange={onMudar}
          onSubmit={(evento) => {
            evento.preventDefault();
            // O Enter também envia com o botão desligado em alguns navegadores.
            if (!ocupado) onEnviar();
          }}
          className={caixa}
        >
          {conteudo}
        </form>
      ) : (
        <div className={caixa}>{conteudo}</div>
      )}
      {confirmacao}
    </div>,
    document.body,
  );
}
