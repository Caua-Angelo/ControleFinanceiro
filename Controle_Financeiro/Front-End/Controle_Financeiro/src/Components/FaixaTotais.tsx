import { useEffect, useRef, useState, type CSSProperties } from "react";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { formatarPercentual, formatarValor, PERCENTUAL_OCULTO } from "../Utils/formatarValor";
import { escreverPercentual, type LimiteDoTotal } from "../Utils/orcamento";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { ValorAnimado } from "./ValorAnimado";
import { Informacao } from "./Informacao";

type IdTotal = "receitas" | "despesas" | "investimentos";

type Totais = Record<IdTotal | "saldo", number>;

const nomeCurto = (chave: string) => dayjs(`${chave}-01`).locale("pt-br").format("MMM");

const textoDoPercentual = (percentual: number) => (percentual > 0 && percentual < 1 ? "<1%" : formatarPercentual(percentual));

/** Abaixo desta parte da barra, em %, a área de toque passa por cima das vizinhas. */
const PARTE_ESTREITA = 13;

/** Quanto da receita foi gasto, investido e sobrou. Se as saídas passam da receita, elas ocupam a barra toda. */
function BarraDaReceita({ receitas, despesas, investimentos, saldo, limite }: Totais & { limite: LimiteDoTotal | null }) {
  const { oculto } = useValoresVisiveis();
  const ref = useRef<HTMLDivElement>(null);
  // "x" é onde o mouse ou o dedo está, em % da barra; pelo teclado é nulo, e o balão fica no meio da parte.
  const [balao, setBalao] = useState<{ id: string; x: number | null } | null>(null);
  const aberto = balao !== null;

  // No Safari do iPhone, tocar num botão não dá foco a ele; por isso o toque fora é ouvido na página.
  useEffect(() => {
    if (!aberto) return;
    const aoTocarFora = (evento: PointerEvent) => {
      if (!ref.current?.contains(evento.target as Node)) setBalao(null);
    };
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setBalao(null);
    };
    document.addEventListener("pointerdown", aoTocarFora);
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("pointerdown", aoTocarFora);
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [aberto]);

  function abrirEm(id: string, clientX: number) {
    const { left, width } = ref.current!.getBoundingClientRect();
    setBalao({ id, x: width > 0 ? ((clientX - left) / width) * 100 : null });
  }

  if (oculto) {
    return (
      <div data-testid="barra-receita" className="mt-4 flex h-10 items-center rounded-xl bg-espuma px-3 text-sm font-bold text-texto-suave">
        {PERCENTUAL_OCULTO} da receita gasta
      </div>
    );
  }

  const partes = [
    { id: "gasto", rotulo: "gasto", valor: despesas, cor: "bg-resumo-despesa" },
    { id: "investido", rotulo: "investido", valor: investimentos, cor: "bg-resumo-investimento" },
    { id: "sobrou", rotulo: "sobrou", valor: Math.max(saldo, 0), cor: "bg-resumo-receita" },
  ].filter((parte) => parte.valor > 0);
  const total = partes.reduce((soma, parte) => soma + parte.valor, 0);

  // Os gastos começam na ponta esquerda, então a marca mostra até onde o vermelho pode ir. Limite maior que a barra não tem marca.
  const posicao = limite?.limite == null ? null : (limite.limite / total) * 100;
  const comMarca = limite && posicao !== null && posicao <= 100;

  const inicioDa = (indice: number) => partes.slice(0, indice).reduce((soma, anterior) => soma + (anterior.valor / total) * 100, 0);
  const indiceAberto = partes.findIndex(({ id }) => id === balao?.id);
  const parteAberta = partes[indiceAberto];
  const lugar = parteAberta ? (balao?.x ?? inicioDa(indiceAberto) + (parteAberta.valor / total) * 50) : 0;

  const barra = (
    <div ref={ref} className="relative" onPointerLeave={(evento) => evento.pointerType === "mouse" && setBalao(null)}>
      <div data-testid="barra-receita" role="group" aria-label="Para onde foi a receita" className="flex h-6">
        {partes.map(({ id, rotulo, valor, cor }, indice) => {
          const parte = (valor / total) * 100;
          const percentual = textoDoPercentual((valor / receitas) * 100);
          return (
            <button
              key={id}
              type="button"
              data-testid={`parte-${id}`}
              aria-label={`${percentual} ${rotulo}: ${formatarValor(valor)}`}
              onPointerMove={(evento) => evento.pointerType === "mouse" && abrirEm(id, evento.clientX)}
              onFocus={() => setBalao({ id, x: null })}
              onBlur={() => setBalao(null)}
              // Enter e Espaço também chegam como clique, mas sem posição na tela (detail 0).
              onClick={(evento) => (evento.detail > 0 ? abrirEm(id, evento.clientX) : setBalao({ id, x: null }))}
              // A barra tem 14px, mas a área do clique tem 24px, e 40px no toque.
              className={`alvo-toque enche-parte group/parte flex min-w-0 cursor-pointer items-center not-first:-ml-px focus:outline-none ${parte < PARTE_ESTREITA ? "z-10" : ""}`}
              // Cada parte passa 1px por cima da anterior, para não aparecer uma linha clara na emenda.
              style={{ flex: `${valor} 0 0px`, "--ordem": indice } as CSSProperties}
            >
              <span
                className={`h-3.5 w-full group-first/parte:rounded-l-full group-last/parte:rounded-r-full group-focus-visible/parte:ring-3 group-focus-visible/parte:ring-inset group-focus-visible/parte:ring-na-barra ${cor}`}
              />
            </button>
          );
        })}
      </div>
      {parteAberta && (
        // O leitor de tela já recebe o valor no nome do botão. O balão encosta na barra, para o mouse poder passar para ele.
        <div data-testid="balao-da-barra" aria-hidden="true" style={{ "--lugar": `${lugar}%` } as CSSProperties} className="contents">
          {/* O balão acompanha o mouse, mas para nas pontas da barra; a seta continua no lugar apontado. */}
          <div className="absolute bottom-full left-[clamp(4.5rem,var(--lugar),100%-4.5rem)] z-20 w-36 -translate-x-1/2 pb-2">
            <div className="rounded-lg border border-borda bg-balao px-2 py-1 text-center leading-5 text-white shadow-lg shadow-abismo/40">
              <span className="block text-xs font-medium first-letter:uppercase">{parteAberta.rotulo}</span>
              <strong className="block whitespace-nowrap tabular-nums">{formatarValor(parteAberta.valor)}</strong>
            </div>
          </div>
          <span className="pointer-events-none absolute bottom-full left-[clamp(0.75rem,var(--lugar),100%-0.75rem)] z-20 mb-1 size-2.5 -translate-x-1/2 rotate-45 border-r border-b border-borda bg-balao" />
        </div>
      )}
    </div>
  );

  const legenda = (
    <ul data-testid="legenda-da-barra" className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-texto-suave">
      {partes.map(({ id, rotulo, valor, cor }) => (
        <li key={id} className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`size-2.5 rounded-full ${cor}`} />
          <strong className="text-texto tabular-nums">{textoDoPercentual((valor / receitas) * 100)}</strong> {rotulo}
        </li>
      ))}
    </ul>
  );

  if (!comMarca) return <div className="mt-3">{barra}{legenda}</div>;
  return (
    <div className="relative mt-1.5 pt-[19px]">
      {barra}
      {/* A marca fica em cima da barra, sem cortá-la. */}
      <svg data-testid="marca-limite" aria-hidden="true" viewBox="0 0 10 6" style={{ left: `${posicao}%` }} className="absolute top-4 h-1.5 w-2.5 -translate-x-1/2 fill-texto">
        <path d="M0 0h10L5 6z" />
      </svg>
      <span
        aria-hidden="true"
        // Perto das pontas o texto para antes da borda.
        style={{ left: `clamp(2.25rem, ${posicao}%, 100% - 2.25rem)` }}
        className="absolute top-0 -translate-x-1/2 whitespace-nowrap text-xs font-bold leading-4 text-texto"
      >
        limite{limite.percentual != null && !limite.receita.doMesAnterior && ` ${escreverPercentual(limite.percentual)}`}
      </span>
      {legenda}
    </div>
  );
}

const COR_DO_LIMITE = { folga: "text-receita", atencao: "text-aviso", passou: "text-despesa" } as const;

function FraseDoLimite({ limite: { percentual, limite, gasto, situacao, receita } }: { limite: LimiteDoTotal }) {
  const { oculto } = useValoresVisiveis();
  const emReais = limite === null ? null : formatarValor(limite, { oculto });
  const daReceita = percentual != null && `${oculto ? PERCENTUAL_OCULTO : escreverPercentual(percentual)} da receita${receita.doMesAnterior ? ` de ${nomeCurto(receita.mes)}` : ""}`;

  const explicacao =
    limite === null
      ? "O valor em reais aparece quando você adicionar uma receita."
      : daReceita && receita.doMesAnterior && `Por enquanto a conta usa a receita de ${nomeCurto(receita.mes)}, porque a deste mês ainda é menor.`;

  return (
    <p data-testid="limite-total" className="mt-1 text-sm text-texto-suave">
      Seu limite de gastos é <strong className="text-texto">{daReceita || emReais}</strong>
      {daReceita && emReais && ` (${emReais})`}.
      {limite !== null && !oculto && (
        <strong className={COR_DO_LIMITE[situacao]}>
          {" "}
          {situacao === "passou" ? `Você passou ${formatarValor(gasto - limite)} do limite.` : `Ainda dá para gastar ${formatarValor(limite - gasto)}.`}
        </strong>
      )}
      {explicacao && (
        <>
          {" "}
          <Informacao sobre="a conta do limite">{explicacao}</Informacao>
        </>
      )}
    </p>
  );
}

const TOTAIS = [
  { id: "receitas", rotulo: "Receitas", cor: "text-resumo-receita" },
  { id: "despesas", rotulo: "Despesas", cor: "text-resumo-despesa" },
  { id: "investimentos", rotulo: "Investimentos", cor: "text-resumo-investimento" },
  { id: "saldo", rotulo: "Saldo", cor: "text-texto" },
] as const;

/** A conta do mês, no topo da Visão geral: receitas, menos despesas, menos investimentos, e o saldo. Com filtro de tipo falta uma parte, e o saldo não aparece. */
export function FaixaTotais({ filtrado = false, ...valores }: Totais & { filtrado?: boolean }) {
  const { oculto } = useValoresVisiveis();

  return (
    // No celular, a conta é somada na vertical, como no papel.
    <section data-testid="indicadores" aria-label="Totais do mês" className="flex flex-col md:flex-row md:items-end md:gap-[clamp(1rem,2.6vw,2.75rem)]">
      {TOTAIS.map(({ id, rotulo, cor }) => {
        const valor = valores[id];
        const saldo = id === "saldo";
        // Mês com mais vendas do que compras: o custo das ações vendidas voltou para a conta.
        const resgatado = id === "investimentos" && valor < 0;
        const sinal = filtrado || oculto || saldo || id === "receitas" || valor === 0 ? "" : resgatado ? "+ " : "− ";
        return (
          <div
            key={id}
            data-testid={`indicador-${id}`}
            // A partir de 1024px, o saldo começa na mesma linha vertical da coluna da direita.
            className={`flex items-baseline justify-between gap-3 md:block ${
              saldo
                ? "mt-1.5 border-t-2 border-texto pt-2.5 md:mt-0 md:ml-auto md:border-0 md:pt-0 md:text-right lg:w-75 lg:text-left xl:w-[calc((100%-2.5rem)*0.3-2.5rem)]"
                : "py-1 md:py-0"
            }`}
          >
            <p className={saldo ? "font-bold text-texto" : "text-sm font-medium text-texto-suave"}>{rotulo}</p>
            <div
              className={`whitespace-nowrap tabular-nums ${
                saldo
                  ? "text-[1.75rem] leading-9 font-extrabold tracking-tight md:text-[clamp(2rem,3.4vw,3.25rem)] md:leading-[1.1]"
                  : "text-lg leading-7 font-semibold md:text-[clamp(1.125rem,1.75vw,1.5rem)] md:leading-8"
              } ${saldo && valor < 0 && !filtrado && !oculto ? "text-despesa" : cor}`}
            >
              {sinal}
              <span data-testid={`valor-${id}`}>
                {saldo && filtrado ? <span title="Escolha Todos para ver o saldo">–</span> : <ValorAnimado valor={resgatado ? -valor : valor} oculto={oculto} />}
                {resgatado && <span className="text-sm font-semibold">{" resgatado"}</span>}
              </span>
            </div>
          </div>
        );
      })}
    </section>
  );
}

interface CardDaReceitaProps extends Totais {
  /** Com filtro de tipo faltam receitas ou saídas, e a barra não aparece. */
  filtrado?: boolean;
  /** Antes de os dados chegarem, guarda o lugar da barra, para a tela não pular. */
  carregando?: boolean;
  /** Limite do total de gastos do mês; nulo quando não foi definido ou não se aplica. */
  limite?: LimiteDoTotal | null;
  /** Abre a janela de limites; sem ele, o link aparece desligado. */
  onDefinirLimites?: () => void;
}

/** Quanto da receita do mês foi gasto, investido e sobrou, com o limite de gastos. */
export function CardDaReceita({ filtrado = false, carregando = false, limite = null, onDefinirLimites, ...totais }: CardDaReceitaProps) {
  const { oculto } = useValoresVisiveis();
  const comBarra = totais.receitas > 0 && !filtrado;
  const passou = Math.round(-totais.saldo * 100) / 100;

  let conteudo = <p className="mt-2 text-sm text-texto-suave">{filtrado ? "Escolha Todos para ver a barra do mês inteiro." : "A barra aparece quando houver uma receita no mês."}</p>;
  if (carregando) conteudo = <div data-testid="lugar-da-barra" aria-hidden="true" className="mt-3 h-13 rounded-xl bg-espuma" />;
  else if (comBarra) conteudo = <BarraDaReceita {...totais} limite={limite} />;

  return (
    <section data-testid="para-onde-foi" aria-label="Para onde foi a receita" >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-texto text-lg font-bold tracking-tight">Para onde foi a receita</h2>
        <button
          type="button"
          disabled={!onDefinirLimites}
          onClick={onDefinirLimites}
          className="alvo-toque -mx-2 rounded-md px-2 py-1.5 text-sm font-semibold text-tinta hover:underline focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta disabled:cursor-not-allowed disabled:no-underline disabled:opacity-50"
        >
          Definir limites
        </button>
      </div>
      {limite && <FraseDoLimite limite={limite} />}
      {conteudo}
      {comBarra && !carregando && passou > 0 && (
        <p data-testid="aviso-passou" className="mt-2 text-sm font-semibold text-despesa">
          Você gastou e investiu {formatarValor(passou, { oculto })} a mais do que recebeu.
        </p>
      )}
    </section>
  );
}
