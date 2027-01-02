import type { ReactNode, Ref } from "react";

import { ErroAoEnviar } from "./ErroAoEnviar";

const BOTAO = "alvo-toque inline-flex min-h-10 items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
export const CLASSE_CANCELAR = `botao-contorno ${BOTAO} border border-borda bg-superficie text-texto hover:bg-espuma`;
const PRINCIPAL = `botao-cheio ${BOTAO} bg-tinta text-white hover:bg-tinta-escura`;
const PERIGO = `botao-contorno ${BOTAO} border border-despesa text-despesa hover:bg-despesa/10`;

interface BotoesDaJanelaProps {
  onCancelar: () => void;
  /** Texto do botão principal. */
  rotulo: string;
  /** Enquanto envia, os botões ficam desligados e o principal mostra `rotuloOcupado`. */
  ocupado?: boolean;
  rotuloOcupado?: string;
  /** Sem ele, o botão principal envia o formulário. */
  onPrincipal?: () => void;
  /** O principal desligado por outro motivo, como faltar escolher algo. */
  desligado?: boolean;
  /** Ação sem volta: contorno vermelho. */
  perigo?: boolean;
  /** Por que o envio falhou. */
  erro?: string | null;
  cancelarRef?: Ref<HTMLButtonElement>;
  rotuloCancelar?: string;
  /** Ação à parte, no canto esquerdo, como "Excluir" na meta. */
  inicio?: ReactNode;
  /** Ação entre "Cancelar" e o principal. */
  meio?: ReactNode;
  className?: string;
}

/** Fim de toda janela de cadastro ou edição: "Cancelar" e, à direita, o botão principal. Sem espaço na linha, o principal fica em cima. */
export function BotoesDaJanela({
  onCancelar,
  rotulo,
  ocupado = false,
  rotuloOcupado = "Salvando...",
  onPrincipal,
  desligado = false,
  perigo = false,
  erro = null,
  cancelarRef,
  rotuloCancelar = "Cancelar",
  inicio,
  meio,
  className = "mt-6",
}: BotoesDaJanelaProps) {
  return (
    <div className={className}>
      <ErroAoEnviar mensagem={erro} className="mb-4" />
      <div data-testid="botoes-da-janela" className="flex flex-wrap-reverse items-center justify-end gap-3">
        {inicio && <span className="mr-auto flex">{inicio}</span>}
        <button ref={cancelarRef} type="button" onClick={onCancelar} disabled={ocupado} className={CLASSE_CANCELAR}>
          {rotuloCancelar}
        </button>
        {meio}
        <button type={onPrincipal ? "button" : "submit"} onClick={onPrincipal} disabled={ocupado || desligado} className={perigo ? PERIGO : PRINCIPAL}>
          {ocupado ? rotuloOcupado : rotulo}
        </button>
      </div>
    </div>
  );
}
