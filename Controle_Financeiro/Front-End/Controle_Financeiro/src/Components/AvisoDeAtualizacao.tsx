import dayjs from "dayjs";

interface AvisoDeAtualizacaoProps {
  /** A tela mostra a cópia guardada e a resposta da API ainda não chegou. */
  atualizando: boolean;
  /** Quando a API respondeu pela última vez, se a atualização falhou. */
  dadosDe: number | null;
}

/** Diz que os números ainda não são os de agora. Ocupa o espaço acima da tela, sem empurrar o conteúdo. */
export function AvisoDeAtualizacao({ atualizando, dadosDe }: AvisoDeAtualizacaoProps) {
  return (
    <p role="status" className="absolute right-1 bottom-full mb-0! whitespace-nowrap text-xs leading-4 text-white md:mb-1! lg:right-3">
      {atualizando ? "Atualizando..." : dadosDe !== null && `Dados de ${dayjs(dadosDe).format("DD/MM [às] HH:mm")}`}
    </p>
  );
}
