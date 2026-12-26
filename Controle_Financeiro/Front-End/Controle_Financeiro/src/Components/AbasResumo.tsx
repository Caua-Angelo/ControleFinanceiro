import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";

import { animacoesLigadas } from "../Utils/animacoes";
import { idDaAba, idDoPainel } from "../Utils/resumo";

export interface AbaResumo<T extends string = string> {
  id: T;
  /** O que vem depois de " · " some no celular, para as abas caberem numa linha. */
  rotulo: string;
}

interface AbasResumoProps<T extends string> {
  abas: AbaResumo<T>[];
  ativa: T;
  onTrocar: (id: T) => void;
  rotulo?: string;
}

/** Bordas do fundo escuro, em pixels, contadas da primeira aba. */
interface Fundo {
  esquerda: number;
  direita: number;
}

const FOLGA_PARA_ARRASTAR = 4;
const CLASSE_ABA =
  "flex h-8 flex-auto items-center justify-center whitespace-nowrap rounded-[9px] px-[clamp(2px,12.5vw-40.5px,15px)] text-[13px] max-[359px]:text-xs font-semibold sm:h-9 sm:flex-none sm:px-[18px] sm:text-sm";

/**
 * Abas do Resumo (padrão WAI-ARIA, ativação automática): setas esquerda/direita trocam de aba,
 * Home e End vão para a primeira e a última. Só a aba ativa entra na ordem do Tab.
 * O fundo escuro estica até a aba escolhida e pode ser arrastado (ideia do Rubber Segment, do React Bits).
 */
export function AbasResumo<T extends string>({ abas, ativa, onTrocar, rotulo = "Seções do resumo" }: AbasResumoProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const camada = useRef<HTMLDivElement>(null);
  const mostrada = useRef<number | null>(null);
  const destino = useRef("");
  const arrasto = useRef<{ x: number; inicio: Fundo; movendo: boolean } | null>(null);
  const indiceAtivo = Math.max(0, abas.findIndex((aba) => aba.id === ativa));
  const rotulos = abas.map((aba) => aba.rotulo).join("|");

  function fundoDaAba(indice: number): Fundo {
    const aba = refs.current[indice];
    const inicio = camada.current?.offsetLeft ?? 0;
    return aba ? { esquerda: aba.offsetLeft - inicio, direita: aba.offsetLeft - inicio + aba.offsetWidth } : { esquerda: 0, direita: 0 };
  }

  function recorte({ esquerda, direita }: Fundo) {
    return `inset(0px ${Math.max(0, (camada.current?.offsetWidth ?? 0) - direita)}px 0px ${Math.max(0, esquerda)}px round 9px)`;
  }

  /** Onde o fundo está agora, mesmo no meio do movimento. */
  function fundoAtual(): Fundo {
    const [, direita, , esquerda] = (getComputedStyle(camada.current!).clipPath.match(/-?[\d.]+(?=px)/g) ?? []).map(Number);
    return direita === undefined || esquerda === undefined ? fundoDaAba(indiceAtivo) : { esquerda, direita: camada.current!.offsetWidth - direita };
  }

  function parar() {
    camada.current?.getAnimations?.().forEach((animacao) => animacao.cancel());
  }

  function moverPara(indice: number, animado: boolean) {
    const elemento = camada.current;
    if (!elemento) return;
    const de = fundoAtual();
    const para = fundoDaAba(indice);
    parar();
    destino.current = recorte(para);
    elemento.style.clipPath = destino.current;
    if (!animado || !animacoesLigadas()) return;

    // Estica até cobrir as duas abas; depois a borda de trás chega, passa 3px e volta.
    const sentido = Math.sign(para.esquerda - de.esquerda) || 1;
    const esticado = { esquerda: Math.min(de.esquerda, para.esquerda), direita: Math.max(de.direita, para.direita) };
    const apertado = sentido > 0 ? { ...para, esquerda: para.esquerda + 3 } : { ...para, direita: para.direita - 3 };
    elemento.animate?.(
      [
        { clipPath: recorte(de), easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
        { clipPath: recorte(esticado), offset: 0.2, easing: "cubic-bezier(0.3, 0.6, 0.2, 1)" },
        { clipPath: recorte(apertado), offset: 0.72, easing: "ease-out" },
        { clipPath: recorte(para) },
      ],
      { duration: 560 },
    );
  }

  useLayoutEffect(() => {
    const animado = mostrada.current !== null && mostrada.current !== indiceAtivo;
    mostrada.current = indiceAtivo;
    moverPara(indiceAtivo, animado);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só a troca de aba move o fundo
  }, [indiceAtivo]);

  // Muda a largura da tela, a fonte carrega ou o total da fatura muda: o fundo acompanha a aba, sem animar.
  useEffect(() => {
    const observador = new ResizeObserver(() => {
      // O primeiro aviso costuma chegar sem nada ter mudado e não pode cortar a animação.
      if (recorte(fundoDaAba(indiceAtivo)) !== destino.current) moverPara(indiceAtivo, false);
    });
    for (const aba of refs.current) if (aba) observador.observe(aba);
    return () => observador.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as medidas são lidas na hora
  }, [indiceAtivo, rotulos]);

  function irPara(indice: number) {
    const total = abas.length;
    const novo = ((indice % total) + total) % total;
    onTrocar(abas[novo].id);
    refs.current[novo]?.focus();
  }

  function aoTeclar(evento: KeyboardEvent<HTMLButtonElement>, indice: number) {
    const acoes: Record<string, () => void> = {
      ArrowRight: () => irPara(indice + 1),
      ArrowLeft: () => irPara(indice - 1),
      Home: () => irPara(0),
      End: () => irPara(abas.length - 1),
    };
    const acao = acoes[evento.key];
    if (!acao) return;
    evento.preventDefault();
    acao();
  }

  function aoApertar(evento: PointerEvent) {
    const naAbaAtiva = refs.current[indiceAtivo]?.contains(evento.target as Node);
    if (evento.button !== 0 || !naAbaAtiva) return;
    arrasto.current = { x: evento.clientX, inicio: fundoDaAba(indiceAtivo), movendo: false };
  }

  function aoMover(evento: PointerEvent<HTMLDivElement>) {
    const atual = arrasto.current;
    if (!atual || !camada.current) return;
    const distancia = evento.clientX - atual.x;
    if (!atual.movendo) {
      if (Math.abs(distancia) < FOLGA_PARA_ARRASTAR) return;
      atual.movendo = true;
      evento.currentTarget.setPointerCapture?.(evento.pointerId);
      parar();
    }
    const largura = atual.inicio.direita - atual.inicio.esquerda;
    const esquerda = Math.min(camada.current.offsetWidth - largura, Math.max(0, atual.inicio.esquerda + distancia));
    camada.current.style.clipPath = recorte({ esquerda, direita: esquerda + largura });
  }

  function aoSoltar(cancelado: boolean) {
    const atual = arrasto.current;
    arrasto.current = null;
    if (!atual?.movendo) return;
    const { esquerda, direita } = fundoAtual();
    const distanciaAte = (indice: number) => {
      const aba = fundoDaAba(indice);
      return Math.abs((aba.esquerda + aba.direita - esquerda - direita) / 2);
    };
    const maisPerto = abas.reduce((melhor, _, indice) => (distanciaAte(indice) < distanciaAte(melhor) ? indice : melhor), 0);
    if (cancelado || maisPerto === indiceAtivo) moverPara(indiceAtivo, true);
    else onTrocar(abas[maisPerto].id);
  }

  return (
    <div
      role="tablist"
      aria-label={rotulo}
      onPointerDown={aoApertar}
      onPointerMove={aoMover}
      onPointerUp={() => aoSoltar(false)}
      onPointerCancel={() => aoSoltar(true)}
      className="relative flex w-full touch-pan-y rounded-[13px] bg-espuma p-1 shadow-[inset_0_0_0_1px_var(--color-borda)] select-none sm:w-fit"
    >
      {abas.map((aba, indice) => {
        const selecionada = aba.id === ativa;
        const [nome, valor] = aba.rotulo.split(" · ");
        return (
          <button
            key={aba.id}
            ref={(el) => {
              refs.current[indice] = el;
            }}
            id={idDaAba(aba.id)}
            type="button"
            role="tab"
            aria-selected={selecionada}
            aria-controls={idDoPainel(aba.id)}
            tabIndex={selecionada ? 0 : -1}
            onClick={() => onTrocar(aba.id)}
            onKeyDown={(evento) => aoTeclar(evento, indice)}
            className={`alvo-toque ${CLASSE_ABA} text-texto-suave transition-colors hover:bg-tinta/12 hover:text-tinta-escura focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30 ${selecionada ? "cursor-grab" : ""}`}
          >
            <span>
              {nome}
              {valor && <> <span className="max-sm:hidden">· {valor}</span></>}
            </span>
          </button>
        );
      })}
      {/* Cópia das abas em branco sobre o fundo escuro: só aparece o pedaço recortado. O texto vem do CSS para não ser lido duas vezes. */}
      <div ref={camada} aria-hidden="true" data-testid="fundo-da-aba" className="pointer-events-none absolute inset-1 flex will-change-transform rounded-[9px] bg-marcado text-white">
        {abas.map((aba) => {
          const [nome, valor] = aba.rotulo.split(" · ");
          return (
            <span key={aba.id} className={CLASSE_ABA}>
              <span>
                <span data-texto={nome} className="before:content-[attr(data-texto)]" />
                {valor && <> <span data-texto={`· ${valor}`} className="before:content-[attr(data-texto)] max-sm:hidden" /></>}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
