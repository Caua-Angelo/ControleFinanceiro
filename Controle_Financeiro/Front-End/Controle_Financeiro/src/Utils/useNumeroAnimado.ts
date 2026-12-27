import { useEffect, useRef, useState } from "react";

import { animacoesLigadas } from "./animacoes";

/** Número que vai aos poucos até o alvo. `irPara` muda na hora, para acompanhar um arrasto, ou no tempo dado. */
export function useNumeroAnimado(alvo: number, inicio: number, duracao: number) {
  const [valor, setValor] = useState(() => (animacoesLigadas() ? inicio : alvo));
  const atual = useRef(valor);
  const quadro = useRef(0);

  function mostrar(novo: number) {
    atual.current = novo;
    setValor(novo);
  }

  function animarAte(destino: number, tempo: number) {
    cancelAnimationFrame(quadro.current);
    const origem = atual.current;
    if (origem === destino) return;
    let comeco: number | null = null;
    const passo = (agora: number) => {
      comeco ??= agora;
      const parte = animacoesLigadas() ? Math.min((agora - comeco) / tempo, 1) : 1;
      mostrar(parte === 1 ? destino : origem + (destino - origem) * (1 - (1 - parte) ** 3));
      if (parte < 1) quadro.current = requestAnimationFrame(passo);
    };
    quadro.current = requestAnimationFrame(passo);
  }

  function irPara(destino: number, tempo = 0) {
    if (tempo > 0) return animarAte(destino, tempo);
    cancelAnimationFrame(quadro.current);
    mostrar(destino);
  }

  useEffect(() => {
    animarAte(alvo, duracao);
    return () => cancelAnimationFrame(quadro.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só a troca do alvo anima
  }, [alvo, duracao]);

  return [valor, irPara] as const;
}
