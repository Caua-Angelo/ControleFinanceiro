import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { useNumeroAnimado } from "../Utils/useNumeroAnimado";

/** Espaço dos lados, para os nomes dos meses das pontas caberem. */
const MARGEM = 34;
/** Raio da bolinha com a borda: ela fica inteira mesmo no fim do gráfico. */
const BOLINHA = 7.5;
/** Espaço da ficha de valores, acima da curva. */
const TOPO = 104;
const BASE_DA_FICHA = 60;
/** Distância mínima entre a ficha e as bordas. */
const RESPIRO = 8;

export interface ItemDaFicha {
  valor: string;
  rotulo: string;
  ponto?: "cheio" | "tracejado";
  largura: string;
}

export interface MarcaDoEixo {
  posicao: number;
  nome: string;
  /** Segunda linha, menor. */
  detalhe?: string;
  destaque?: boolean;
}

interface Props {
  /** Posição da última marca; a primeira é 0. */
  ultima: number;
  comecaEm: number;
  /** Valor da curva em qualquer posição, inclusive quebrada. */
  curva: (posicao: number) => number;
  maior: number;
  /** Onde a área deixa de ser cheia: infinita quando ela é toda cheia ou toda tracejada. Sem ela, é onde a linha estiver. */
  divisa?: number;
  /** A linha para só em marcas inteiras. */
  emMarcas?: boolean;
  ficha: (posicao: number) => ItemDaFicha[];
  descrever: (posicao: number) => string;
  rotulo: string;
  /** Avisa a marca escolhida; nulo quando o mouse ou o foco sai e a linha volta para onde começou. */
  onMover?: (posicao: number | null) => void;
  marcas: MarcaDoEixo[];
  /** A linha vai de uma borda à outra, sem espaço dos lados. */
  ateAsBordas?: boolean;
  /** Cor da curva, da área e dos pontos. */
  cor?: string;
}

const PONTOS = { cheio: "bg-current", tracejado: "border border-current" };

/** Área na largura toda, com uma linha que se arrasta e leva a ficha de valores (ideia do Hero 57, do React Bits Pro, com código próprio). */
export function AreaArrastavel({ ultima, comecaEm, curva, maior, divisa, emMarcas, ficha, descrever, rotulo, onMover, marcas, ateAsBordas = false, cor = "text-receita-clara" }: Props) {
  const id = useId();
  const [posicao, irAte] = useNumeroAnimado(comecaEm, 0, 1400);
  const [marca, setMarca] = useState(comecaEm);
  const caixa = useRef<HTMLDivElement>(null);
  const refFicha = useRef<HTMLDivElement>(null);
  const [{ largura, altura, metade }, setTamanho] = useState({ largura: 1200, altura: 360, metade: 170 });

  useLayoutEffect(() => {
    const medir = () => {
      if (!caixa.current || !refFicha.current) return;
      const { clientWidth, clientHeight } = caixa.current;
      if (clientWidth > 0) setTamanho({ largura: clientWidth, altura: clientHeight, metade: refFicha.current.offsetWidth / 2 });
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(caixa.current!);
    observador.observe(refFicha.current!);
    return () => observador.disconnect();
  }, []);

  const mostrada = emMarcas ? marca : Math.round(posicao);
  const margem = ateAsBordas ? 0 : MARGEM;
  const util = largura - 2 * margem;
  // Com um mês só, ele fica no meio.
  const x = (p: number) => (ultima === 0 ? largura / 2 : margem + (p / ultima) * util);
  const y = (v: number) => altura - 2 - (v / (maior || 1)) * (altura - TOPO - 2);
  // A curva passa um pouco das pontas, para encostar nas bordas.
  const folga = (margem / util) * ultima;
  const passos = Math.max(1, Math.min(720, ultima * 40));
  const desenhar = (f: (p: number) => number) =>
    Array.from({ length: passos + 1 }, (_, i) => {
      const p = -folga + (i / passos) * (ultima + 2 * folga);
      return `${i ? "L" : "M"}${(ultima === 0 ? i * largura : x(p)).toFixed(1)} ${y(f(p)).toFixed(1)}`;
    }).join("");
  const linha = desenhar(curva);
  const area = `${linha}V${altura}H0Z`;
  const px = Math.min(largura - BOLINHA, Math.max(BOLINHA, x(posicao)));
  const alturaDaBolinha = y(curva(ultima === 0 ? 0 : ((px - margem) / util) * ultima));
  const corte = divisa === undefined ? x(posicao) : Number.isFinite(divisa) ? x(divisa) : divisa > 0 ? largura : 0;

  // Só as marcas que cabem sem encostar uma na outra, contadas a partir da que está em destaque ou da última.
  const letra = largura < 600 ? 6.5 : 8.5;
  const maisLarga = letra * Math.max(...marcas.map(({ nome, detalhe = "" }) => Math.max(nome.length, detalhe.length)));
  const espaco = Math.max(maisLarga, maisLarga * 1.5 + 12 - margem) + 6;
  const entreMarcas = marcas.length > 1 ? x(marcas[1].posicao) - x(marcas[0].posicao) : espaco;
  const cadaQuantas = Math.max(1, Math.ceil(espaco / entreMarcas));
  const emDestaque = marcas.findIndex(({ destaque }) => destaque);
  const fixa = emDestaque === -1 ? marcas.length - 1 : emDestaque;
  const visiveis = marcas.filter((_, i) => (i - fixa) % cadaQuantas === 0);

  function irPara(nova: number, peloTeclado = false) {
    const limitada = Math.min(ultima, Math.max(0, nova));
    const inteira = Math.round(limitada);
    if (!emMarcas) irAte(limitada);
    else if (inteira !== marca || peloTeclado) irAte(inteira, 220);
    setMarca(inteira);
    if (inteira !== marca || peloTeclado) onMover?.(inteira);
  }
  function voltar() {
    if (!onMover) return;
    irAte(comecaEm, 400);
    setMarca(comecaEm);
    onMover(null);
  }
  function mover(evento: PointerEvent<HTMLDivElement>) {
    irPara(((evento.clientX - evento.currentTarget.getBoundingClientRect().left - margem) / util) * ultima);
  }
  function aoTeclar(evento: KeyboardEvent) {
    const destinos: Record<string, number> = { ArrowRight: mostrada + 1, ArrowUp: mostrada + 1, ArrowLeft: mostrada - 1, ArrowDown: mostrada - 1, PageUp: mostrada + 12, PageDown: mostrada - 12, Home: 0, End: ultima };
    if (!(evento.key in destinos)) return;
    evento.preventDefault();
    irPara(destinos[evento.key], true);
  }

  return (
    <>
      <div
        ref={caixa}
        role="slider"
        tabIndex={0}
        aria-label={rotulo}
        aria-valuemin={0}
        aria-valuemax={ultima}
        aria-valuenow={mostrada}
        aria-valuetext={descrever(mostrada)}
        onKeyDown={aoTeclar}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          mover(e);
        }}
        onPointerMove={(e) => (e.pointerType === "mouse" || e.buttons > 0) && mover(e)}
        // No toque, o ponteiro sai assim que o dedo levanta: o mês tocado continua escolhido.
        onPointerLeave={(e) => e.pointerType !== "touch" && voltar()}
        onBlur={voltar}
        className="relative h-80 cursor-ew-resize touch-pan-y select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50 focus-visible:ring-inset sm:h-96"
      >
        <svg aria-hidden="true" width={largura} height={altura} className={`absolute inset-0 ${cor}`}>
          <defs>
            <linearGradient id={`${id}area`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0.42" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id={`${id}some`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="white" />
              <stop offset="1" stopColor="white" stopOpacity="0.12" />
            </linearGradient>
            <pattern id={`${id}listras`} width="5" height="8" patternUnits="userSpaceOnUse">
              <path d="M.5 0V8" stroke="currentColor" strokeOpacity="0.5" />
            </pattern>
            <mask id={`${id}apaga`}>
              <path d={area} fill={`url(#${id}some)`} />
            </mask>
            <clipPath id={`${id}antes`}>
              <rect width={Math.max(0, corte)} height={altura} />
            </clipPath>
            <clipPath id={`${id}depois`}>
              <rect x={corte} width={Math.max(0, largura - corte)} height={altura} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id}antes)`}>
            <path d={area} fill={`url(#${id}area)`} />
            <path data-testid="curva" d={linha} fill="none" stroke="currentColor" strokeWidth="2.5" />
          </g>
          <g clipPath={`url(#${id}depois)`}>
            <rect width={largura} height={altura} fill={`url(#${id}listras)`} mask={`url(#${id}apaga)`} />
            <path d={linha} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
          </g>
          <line x1="0" x2={largura} y1={altura - 0.5} y2={altura - 0.5} stroke="white" strokeOpacity="0.2" />
          {divisa !== undefined && Number.isFinite(divisa) && <circle cx={corte} cy={y(curva(divisa))} r="4" fill="currentColor" />}
          <line x1={px} x2={px} y1={BASE_DA_FICHA} y2={altura} stroke="white" strokeOpacity="0.45" />
          <circle cx={px} cy={alturaDaBolinha} r="13" fill="currentColor" fillOpacity="0.22" />
          <circle cx={px} cy={alturaDaBolinha} r="6.5" fill="currentColor" className="stroke-abismo" strokeWidth="2" />
        </svg>
        <div
          ref={refFicha}
          data-testid="ficha"
          aria-hidden="true"
          className="absolute top-0 flex w-max gap-3 rounded-2xl bg-oceano ring-1 ring-white/20 px-3 py-2.5 max-[359px]:gap-1.5 max-[359px]:px-2 text-left text-white tabular-nums sm:gap-6 sm:px-5"
          style={{ left: Math.min(largura - metade - RESPIRO, Math.max(metade + RESPIRO, px)), transform: "translateX(-50%)" }}
        >
          {ficha(mostrada).map(({ valor, rotulo: nome, ponto, largura: largo }, i) => (
            <span key={i} className={largo}>
              <span className="block text-sm font-semibold whitespace-nowrap sm:text-base">{valor}</span>
              <span className="flex items-center gap-1.5 text-xs whitespace-nowrap max-[359px]:gap-1 max-[359px]:text-[11px]">
                {ponto && <span className={`size-2 shrink-0 rounded-full ${cor} ${PONTOS[ponto]}`} />}
                {nome}
              </span>
            </span>
          ))}
        </div>
      </div>
      <ul aria-hidden="true" className="relative h-12 text-center text-[11px] text-white sm:text-sm">
        {visiveis.map((item) => {
          const naPonta = item.posicao === ultima && item.detalhe !== undefined;
          return (
            <li
              key={item.posicao}
              data-testid="mes-do-eixo"
              className={`absolute top-2 whitespace-nowrap tabular-nums ${item.destaque ? "font-bold" : ""} ${naPonta ? "right-3 text-right" : "-translate-x-1/2"}`}
              style={naPonta ? undefined : { left: x(item.posicao) }}
            >
              {item.nome}
              {item.detalhe && <span className="block">{item.detalhe}</span>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
