import { useCallback, useLayoutEffect, useRef } from "react";

import { animacoesLigadas } from "../Utils/animacoes";
import { formatarValor, type OpcoesOcultar } from "../Utils/formatarValor";
import type { Moeda } from "../Utils/moeda";
import { valorSemCentavos } from "../Utils/resumo";

const DURACAO = 1200;

/** Valor em dinheiro que conta do número anterior (ou de zero) até o novo quando está na tela, como o Count Up do React Bits. */
export function ValorAnimado({ valor, oculto = false, semCentavos = false, moeda }: { valor: number; oculto?: boolean; semCentavos?: boolean; moeda?: Moeda }) {
  const ref = useRef<HTMLSpanElement>(null);
  const mostrado = useRef(0);
  const formatarNaMoeda = semCentavos ? valorSemCentavos : formatarValor;
  const formatar = useCallback((numero: number, opcoes: OpcoesOcultar = {}) => formatarNaMoeda(numero, { ...opcoes, moeda }), [formatarNaMoeda, moeda]);

  useLayoutEffect(() => {
    const elemento = ref.current;
    const texto = elemento?.firstChild;
    const inicio = mostrado.current;
    if (!elemento || !texto || oculto || inicio === valor || !animacoesLigadas()) {
      mostrado.current = valor;
      return;
    }

    // Escreve no texto que o React criou, para não desenhar o card de novo a cada quadro.
    const escrever = (numero: number) => {
      mostrado.current = numero;
      texto.nodeValue = formatar(numero);
    };
    escrever(inicio);

    let quadro = 0;
    let comeco: number | null = null;
    const passo = (agora: number) => {
      comeco ??= agora;
      const parte = Math.min((agora - comeco) / DURACAO, 1);
      escrever(parte === 1 ? valor : inicio + (valor - inicio) * (1 - (1 - parte) ** 3));
      if (parte < 1) quadro = requestAnimationFrame(passo);
    };
    const observador = new IntersectionObserver((entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting)) return;
      observador.disconnect();
      quadro = requestAnimationFrame(passo);
    });
    observador.observe(elemento);

    return () => {
      observador.disconnect();
      cancelAnimationFrame(quadro);
    };
  }, [valor, oculto, formatar]);

  return <span ref={ref}>{formatar(valor, { oculto })}</span>;
}
