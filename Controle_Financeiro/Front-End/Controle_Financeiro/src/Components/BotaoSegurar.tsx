import type { MouseEvent } from "react";
import toast from "react-hot-toast";

import { useCores } from "../theme/useCores";
import { ICONES } from "./iconesAcao";
import HoldButton from "./reactBits/HoldButton";

interface BotaoSegurarProps {
  aoSegurar: () => void;
  /** Pergunta feita a quem aciona o botão pelo leitor de tela, que não consegue segurar. */
  pergunta: string;
  disabled?: boolean;
}

/** Botão "Excluir" das transações: só exclui depois de segurado por 1,2 segundo. */
export function BotaoSegurar({ aoSegurar, pergunta, disabled }: BotaoSegurarProps) {
  const { cores, letras } = useCores();

  // O leitor de tela manda um clique sem toque nem tecla (detail 0).
  function aoClicar(evento: MouseEvent) {
    if (evento.detail === 0 && !disabled && window.confirm(pergunta)) aoSegurar();
  }

  return (
    <span role="presentation" className="inline-flex" onClick={aoClicar}>
      <HoldButton
        size="sm"
        radius={8}
        holdTime={1200}
        icon={ICONES.excluir}
        doneLabel="Excluindo..."
        disabled={disabled}
        backgroundColor={cores.superficie}
        textColor={letras.despesa}
        fillColor={cores.despesa}
        fillTextColor={cores.branco}
        className="border! border-solid! border-despesa! px-3! text-sm!"
        onTap={() => toast("Segure o botão para excluir.", { id: "segurar-para-excluir" })}
        onHold={aoSegurar}
      >
        Excluir
      </HoldButton>
    </span>
  );
}
