import { useRef } from "react";
import { useDialogo } from "../Utils/useDialogo";
import { BOTAO_SECUNDARIO, BOTAO_DE_PERIGO } from "./pecas";
import { Janela } from "./Janela";

/** "Descartar o que você digitou?", aberta por cima da janela que ia fechar. O foco começa em "Continuar editando". */
export function PerguntaDescartar({ onContinuar, onDescartar }: { onContinuar: () => void; onDescartar: () => void }) {
  const continuar = useRef<HTMLButtonElement>(null);
  const { dialogo } = useDialogo({ onFechar: onContinuar, focoInicial: continuar });

  return (
    <Janela dialogo={dialogo} papel="alertdialog" descritaPor="texto-descartar" titulo="Descartar o que você digitou?" largura="max-w-sm">
        <p id="texto-descartar">
          O que você mudou nesta janela ainda não foi salvo.
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button ref={continuar} type="button" onClick={onContinuar} className={BOTAO_SECUNDARIO}>
            Continuar editando
          </button>
          <button type="button" onClick={onDescartar} className={BOTAO_DE_PERIGO}>
            Descartar
          </button>
        </div>
    </Janela>
  );
}
