import { useEffect, useState } from "react";

import { useCores } from "../theme/useCores";
import { animacoesLigadas } from "../Utils/animacoes";
import { temPlacaDeVideo } from "../Utils/placaDeVideo";
import { useTema } from "../Utils/tema";

import { FundoAurora } from "./FundoAurora";
import GradientWaves from "./reactBits/GradientWaves";

/** Tempo para a tela terminar de abrir antes de medir. */
const ESPERA_MS = 4000;
const QUADROS_MEDIDOS = 60;
const LIMITE_POR_QUADRO_MS = 40;
/** Intervalo maior que este é a aba em segundo plano, não lentidão. */
const PAUSA_MS = 1000;

/** Ondas que se movem devagar atrás do conteúdo. O elemento de fora precisa de `relative isolate` e de uma cor de fundo. */
export function FundoOndas() {
  // São pesadas demais para o processador desenhar sozinho.
  const [aguenta] = useState(temPlacaDeVideo);
  return aguenta ? <Ondas /> : <FundoAurora />;
}

function Ondas() {
  const { cores } = useCores();
  const { tema } = useTema();
  const [paradas, setParadas] = useState(() => !animacoesLigadas());

  // Se o aparelho não acompanha, as ondas viram uma imagem fixa.
  useEffect(() => {
    if (paradas) return;
    let quadro = 0;
    let anterior = 0;
    let total = 0;
    let medidos = 0;

    function medir(agora: number) {
      const intervalo = agora - anterior;
      if (anterior && intervalo < PAUSA_MS) {
        total += intervalo;
        medidos++;
      }
      anterior = agora;
      if (medidos < QUADROS_MEDIDOS) quadro = requestAnimationFrame(medir);
      else if (total / medidos > LIMITE_POR_QUADRO_MS) setParadas(true);
    }

    const espera = setTimeout(() => {
      quadro = requestAnimationFrame(medir);
    }, ESPERA_MS);
    return () => {
      clearTimeout(espera);
      cancelAnimationFrame(quadro);
    };
  }, [paradas]);

  return (
    <div data-testid="fundo-ondas" aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 print:hidden">
      <GradientWaves
        horizonColor={cores.oceano}
        waveColor={cores.investimento}
        crestColor={cores.tinta}
        opacity={tema === "escuro" ? 0.55 : 0.8}
        amplitude={2}
        speed={0.2}
        relief={0.55}
        brightness={1.15}
        grain={0.05}
        fogDepth={22}
        quality="low"
        dpr={0.6}
        intro={!paradas}
        paused={paradas}
      />
    </div>
  );
}
