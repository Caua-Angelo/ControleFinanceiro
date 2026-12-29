import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { formatarPercentual, formatarValor, PERCENTUAL_OCULTO } from "../Utils/formatarValor";
import { escreverPercentual, type LimiteDoTotal } from "../Utils/orcamento";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { Button } from "./Button";
import { ValorAnimado } from "./ValorAnimado";

type IdTotal = "receitas" | "despesas" | "investimentos";

interface FaixaTotaisProps {
  receitas: number;
  despesas: number;
  investimentos: number;
  saldo: number;
  quantidadeLancamentos: number;
  /** Mês do Período ("YYYY-MM") ou "todos". */
  mes: string;
  /** Linha dos gastos por mês, à direita dos totais. */
  grafico?: ReactNode;
  /** Com filtro de tipo faltam receitas ou saídas, e a barra da receita não aparece. */
  filtrado?: boolean;
  /** Antes de os dados chegarem, guarda o lugar da barra, da linha dos gastos e dos botões, para a tela não pular. */
  carregando?: boolean;
  /** Com os dados da última visita na tela, os botões que esperam a API aparecem desligados. */
  atualizando?: boolean;
  /** Limite do total de gastos do mês; nulo quando não foi definido ou não se aplica. */
  limite?: LimiteDoTotal | null;
  /** Abre a janela de limites; sem ele, o botão não aparece. */
  onDefinirLimites?: () => void;
  /** Abre a janela de exportar; sem ele, o botão não aparece. */
  onExportar?: () => void;
  /** Abre o resumo para o imposto de renda; sem ele, o botão não aparece. */
  onImposto?: () => void;
}

const nomeCurto = (chave: string) => dayjs(`${chave}-01`).locale("pt-br").format("MMM");

const textoDoPercentual = (percentual: number) => (percentual > 0 && percentual < 1 ? "<1%" : formatarPercentual(percentual));

/** Abaixo desta parte da barra, em %, a área de toque passa por cima das vizinhas. */
const PARTE_ESTREITA = 13;

/** Quanto da receita foi gasto, investido e sobrou. Se as saídas passam da receita, elas ocupam a barra toda. */
function BarraDaReceita({ receitas, despesas, investimentos, saldo, limite }: Record<IdTotal | "saldo", number> & { limite: LimiteDoTotal | null }) {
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
      <div data-testid="barra-receita" className="mt-4 flex h-10 items-center rounded-xl bg-borda px-3 text-sm font-bold text-texto-suave">
        {PERCENTUAL_OCULTO} da receita gasta
      </div>
    );
  }

  const partes = [
    { id: "gasto", rotulo: "gasto", valor: despesas, cor: "bg-resumo-despesa from-resumo-despesa to-resumo-despesa-forte" },
    { id: "investido", rotulo: "investido", valor: investimentos, cor: "bg-resumo-investimento from-resumo-investimento to-resumo-investimento-forte" },
    { id: "sobrou", rotulo: "sobrou", valor: Math.max(saldo, 0), cor: "bg-resumo-receita from-resumo-receita to-resumo-receita-forte" },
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
      <div data-testid="barra-receita" role="group" aria-label="Para onde foi a receita" className="flex h-10 overflow-hidden rounded-xl bg-espuma">
        {partes.map(({ id, rotulo, valor, cor }, indice) => {
          const parte = (valor / total) * 100;
          const percentual = textoDoPercentual((valor / receitas) * 100);
          // O texto só aparece quando cabe: abaixo de 8% some no celular, abaixo de 3% some em todas as telas.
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
              className={`alvo-toque enche-parte bg-linear-to-r not-first:-ml-px flex min-w-0 cursor-pointer items-center whitespace-nowrap text-xs font-bold text-na-barra focus:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-na-barra md:text-sm ${id === "sobrou" ? "justify-end" : ""} ${parte < PARTE_ESTREITA ? "z-10" : ""} ${cor}`}
              // Cada parte passa 1px por cima da anterior, para não aparecer uma linha clara na emenda.
              style={{ flex: `${valor} 0 0px`, "--ordem": indice } as CSSProperties}
            >
              {parte >= 3 && (
                <span className={`min-w-0 overflow-hidden ${parte < 8 ? "hidden md:inline" : ""} ${parte < 20 ? "flex-1 text-center" : "px-3"}`}>
                  {percentual}
                  {parte >= 20 && <span className="hidden md:inline"> {rotulo}</span>}
                </span>
              )}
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

  if (!comMarca) return <div className="mt-4">{barra}</div>;
  return (
    <div className="relative mt-1.5 pt-6">
      {barra}
      {/* A marca fica em cima da barra, sem cortá-la. */}
      <svg data-testid="marca-limite" aria-hidden="true" viewBox="0 0 10 6" style={{ left: `${posicao}%` }} className="absolute top-4 h-1.5 w-2.5 -translate-x-1/2 fill-texto">
        <path d="M0 0h10L5 6z" />
      </svg>
      <span
        aria-hidden="true"
        // Perto das pontas o texto para antes da borda do card.
        style={{ left: `clamp(2.25rem, ${posicao}%, 100% - 2.25rem)` }}
        className="absolute top-0 -translate-x-1/2 whitespace-nowrap text-xs font-bold leading-4 text-texto"
      >
        limite{limite.percentual != null && !limite.receita.doMesAnterior && ` ${escreverPercentual(limite.percentual)}`}
      </span>
    </div>
  );
}

const COR_DO_LIMITE = { folga: "text-receita", atencao: "text-aviso", passou: "text-despesa" } as const;

function FraseDoLimite({ limite: { percentual, limite, gasto, situacao, receita } }: { limite: LimiteDoTotal }) {
  const { oculto } = useValoresVisiveis();
  const emReais = limite === null ? null : formatarValor(limite, { oculto });
  const daReceita = percentual != null && `${oculto ? PERCENTUAL_OCULTO : escreverPercentual(percentual)} da receita`;

  return (
    <p data-testid="limite-total" className="mt-4 self-end text-sm text-texto-suave lg:mt-3">
      Seu limite de gastos é <strong className="text-texto">{daReceita || emReais}</strong>
      {daReceita && emReais && ` (${emReais})`}.
      {limite === null && " O valor em reais aparece quando você adicionar uma receita."}
      {limite !== null && !oculto && (
        <strong className={COR_DO_LIMITE[situacao]}>
          {" "}
          {situacao === "passou" ? `Você passou ${formatarValor(gasto - limite)} do limite.` : `Ainda dá para gastar ${formatarValor(limite - gasto)}.`}
        </strong>
      )}
      {daReceita && receita.doMesAnterior && ` Por enquanto a conta usa a receita de ${nomeCurto(receita.mes)}, porque a deste mês ainda é menor.`}
    </p>
  );
}

const ESTILO: Record<IdTotal, { rotulo: string; texto: string; marca: string }> = {
  receitas: { rotulo: "Receitas", texto: "text-resumo-receita", marca: "bg-resumo-receita" },
  despesas: { rotulo: "Despesas", texto: "text-resumo-despesa", marca: "bg-resumo-despesa" },
  investimentos: { rotulo: "Investimentos", texto: "text-resumo-investimento", marca: "bg-resumo-investimento" },
};

function Total({ id, valor }: { id: IdTotal; valor: number }) {
  const { oculto } = useValoresVisiveis();
  const estilo = ESTILO[id];
  const resgatado = id === "investimentos" && valor < 0;

  return (
    <div data-testid={`indicador-${id}`}>
      <p className="flex items-center gap-1.5 text-xs font-medium text-texto-suave">
        <span className={`size-2 rounded-xs ${estilo.marca}`} aria-hidden="true" />
        {estilo.rotulo}
      </p>
      <div data-testid={`valor-${id}`} className={`whitespace-nowrap text-base font-bold tabular-nums ${estilo.texto}`}>
        {/* Mês com mais vendas do que compras: o custo das ações vendidas voltou para a conta. */}
        <ValorAnimado valor={resgatado ? -valor : valor} oculto={oculto} />
        {resgatado && <span className="text-sm font-semibold">{" resgatado"}</span>}
      </div>
    </div>
  );
}

/** Card "Resumo" da Visão geral: os totais do mês, a linha dos gastos e para onde foi a receita. */
export function FaixaTotais({
  receitas,
  despesas,
  investimentos,
  saldo,
  quantidadeLancamentos,
  mes,
  grafico,
  filtrado = false,
  carregando = false,
  atualizando = false,
  limite = null,
  onDefinirLimites,
  onExportar,
  onImposto,
}: FaixaTotaisProps) {
  const { oculto } = useValoresVisiveis();
  const comBarra = !carregando && receitas > 0 && !filtrado;
  const passou = Math.round(-saldo * 100) / 100;
  const esperandoApi = carregando || atualizando;
  const lancamentos = `${quantidadeLancamentos} ${quantidadeLancamentos === 1 ? "transação" : "transações"}`;

  return (
    <section data-testid="indicadores" aria-label="Totais do mês" className="rounded-2xl border border-borda bg-superficie p-4 shadow-lg shadow-abismo/25 sm:p-6">
      <div className="grid gap-x-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:grid-rows-[auto_1fr]">
        <div>
          <h2 className="titulo-degrade text-lg font-bold tracking-tight">
            Resumo de {mes === "todos" ? "todos os meses" : dayjs(`${mes}-01`).locale("pt-br").format("MMMM")}
          </h2>
          <p data-testid="resumo-lancamentos" className="mt-0.5 text-sm text-texto-suave">
            {comBarra ? `${lancamentos}. Para onde foi o dinheiro que entrou:` : lancamentos}
          </p>
          <div data-testid="grade-totais" className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 md:flex md:flex-wrap xl:gap-x-10">
            <Total id="receitas" valor={receitas} />
            <Total id="despesas" valor={despesas} />
            <Total id="investimentos" valor={investimentos} />
          </div>
        </div>

        <div className="mt-4 min-w-0 space-y-3 lg:row-span-2 lg:mt-0">
          {(esperandoApi || onDefinirLimites || onExportar || onImposto) && (
            <div className="flex flex-wrap gap-2 lg:justify-end">
              {(esperandoApi || onDefinirLimites) && <Button label="Definir limites" variant="acao" disabled={!onDefinirLimites} onClick={() => onDefinirLimites?.()} />}
              {(esperandoApi || onExportar) && <Button label="Baixar Excel ou PDF" variant="acao" disabled={!onExportar} onClick={() => onExportar?.()} />}
              {onImposto && <Button label="Imposto de renda" variant="acao" onClick={onImposto} />}
            </div>
          )}
          {carregando ? <div data-testid="lugar-da-linha" aria-hidden="true" className="h-31 rounded-xl bg-espuma" /> : grafico}
        </div>

        {limite && <FraseDoLimite limite={limite} />}
        {carregando && !filtrado && <div aria-hidden="true" className="mt-4 h-5 lg:hidden" />}
      </div>

      {carregando && !filtrado && <div data-testid="lugar-da-barra" aria-hidden="true" className="mt-7.5 h-10 rounded-xl bg-espuma" />}
      {comBarra && <BarraDaReceita receitas={receitas} despesas={despesas} investimentos={investimentos} saldo={saldo} limite={limite} />}
      {comBarra && passou > 0 && (
        <p data-testid="aviso-passou" className="mt-2 text-sm font-semibold text-despesa">
          Você gastou e investiu {formatarValor(passou, { oculto })} a mais do que recebeu.
        </p>
      )}
    </section>
  );
}
