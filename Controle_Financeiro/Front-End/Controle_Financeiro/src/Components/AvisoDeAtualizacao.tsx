import { useEffect, useState } from "react";
import dayjs from "dayjs";

/** Tempo mínimo do aviso na tela, para dar para ler mesmo quando a API responde rápido. */
export const TEMPO_DO_AVISO = 1000;

interface AvisoDeAtualizacaoProps {
  /** A tela mostra a cópia guardada e a resposta da API ainda não chegou. Só acontece ao abrir a tela. */
  atualizando: boolean;
  /** Quando a API respondeu pela última vez, se a atualização falhou. */
  dadosDe: number | null;
}

/** Diz que os números ainda não são os de agora. Fica sobre a borda do cabeçalho (z-50), por cima dela, sem empurrar o conteúdo nem cobrir botões. */
export function AvisoDeAtualizacao({ atualizando, dadosDe }: AvisoDeAtualizacaoProps) {
  const [tempoMinimo, setTempoMinimo] = useState(atualizando);

  useEffect(() => {
    if (!tempoMinimo) return;
    const espera = setTimeout(() => setTempoMinimo(false), TEMPO_DO_AVISO);
    return () => clearTimeout(espera);
  }, [tempoMinimo]);

  const girando = atualizando || tempoMinimo;

  return (
    <p role="status" className="pointer-events-none absolute inset-x-0 -top-4.25 z-51 mb-0! flex justify-center">
      {(girando || dadosDe !== null) && (
        <span className="flex h-7 items-center gap-2 whitespace-nowrap rounded-full border border-tinta-clara bg-abismo px-3.5 text-sm font-semibold text-white shadow-lg shadow-abismo/30">
          {girando && <span aria-hidden="true" className="size-4 rounded-full border-2 border-white/20 border-t-tinta-clara motion-safe:animate-spin" />}
          {girando ? "Atualizando..." : `Dados de ${dayjs(dadosDe).format("DD/MM [às] HH:mm")}`}
        </span>
      )}
    </p>
  );
}
