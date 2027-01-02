import { useEffect, useRef, type ReactNode } from "react";

import { useDialogo } from "../Utils/useDialogo";
import { BotoesDaJanela } from "./BotoesDaJanela";
import { Janela } from "./Janela";

interface ModalExcluirProps {
  /** A pergunta, com o nome do item. */
  titulo: string;
  /** O que será apagado. */
  children: ReactNode;
  onFechar: () => void;
  /** Chamado depois de a janela pedir para fechar. */
  onConfirmar: () => void;
}

/** Confirmação antes de excluir cartão, compra parcelada, meta ou recorrência. Abre com o foco em "Cancelar". */
export function ModalExcluir({ titulo, children, onFechar, onConfirmar }: ModalExcluirProps) {
  const { dialogo } = useDialogo({ onFechar });
  const cancelar = useRef<HTMLButtonElement>(null);

  // Vem depois do useDialogo, que põe o foco na janela.
  useEffect(() => cancelar.current?.focus(), []);

  return (
    <Janela dialogo={dialogo} descritaPor="texto-excluir" titulo={titulo}>
        <p id="texto-excluir">
          {children}
        </p>
        <BotoesDaJanela
          cancelarRef={cancelar}
          onCancelar={onFechar}
          rotulo="Excluir"
          perigo
          onPrincipal={() => {
            onFechar();
            onConfirmar();
          }}
        />
    </Janela>
  );
}
