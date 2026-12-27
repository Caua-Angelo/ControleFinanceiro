import type { ReactNode } from "react";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { formatarPercentual, formatarValor, PERCENTUAL_OCULTO } from "../Utils/formatarValor";
import { escreverPercentual, type LimiteDoTotal } from "../Utils/orcamento";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { Button } from "./Button";
import { ValorAnimado } from "./ValorAnimado";

type IdTotal = "receitas" | "despesas" | "investimentos" | "saldo";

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

/** Quanto da receita foi gasto, investido e sobrou. Se as saídas passam da receita, elas ocupam a barra toda. */
function BarraDaReceita({ receitas, despesas, investimentos, saldo, limite }: Record<IdTotal, number> & { limite: LimiteDoTotal | null }) {
  const { oculto } = useValoresVisiveis();

  if (oculto) {
    return (
      <div data-testid="barra-receita" className="mt-4 flex h-10 items-center rounded-xl bg-borda px-3 text-sm font-bold text-texto-suave">
        {PERCENTUAL_OCULTO} da receita gasta
      </div>
    );
  }

  const partes = [
    { id: "gasto", rotulo: "gasto", valor: despesas, cor: "bg-barra-despesa" },
    { id: "investido", rotulo: "investido", valor: investimentos, cor: "bg-barra-investimento" },
    { id: "sobrou", rotulo: "sobrou", valor: Math.max(saldo, 0), cor: "bg-barra-receita" },
  ].filter((parte) => parte.valor > 0);
  const total = partes.reduce((soma, parte) => soma + parte.valor, 0);

  // Os gastos começam na ponta esquerda, então o risco mostra até onde o vermelho pode ir. Limite maior que a barra não tem risco.
  const posicao = limite?.limite == null ? null : (limite.limite / total) * 100;
  const comRisco = limite && posicao !== null && posicao <= 100;

  const barra = (
    <div
      data-testid="barra-receita"
      role="img"
      aria-label={`Da receita: ${partes.map((parte) => `${textoDoPercentual((parte.valor / receitas) * 100)} ${parte.rotulo}`).join(", ")}`}
      className="flex h-10 gap-1 overflow-hidden rounded-xl"
    >
      {partes.map(({ id, rotulo, valor, cor }, indice) => {
        const parte = (valor / total) * 100;
        // Quando o risco corta a parte, o texto fica no lado maior, para o risco não passar por cima dele.
        const inicio = partes.slice(0, indice).reduce((soma, anterior) => soma + (anterior.valor / total) * 100, 0);
        const corte = comRisco && posicao > inicio && posicao < inicio + parte ? posicao - inicio : null;
        const antes = corte !== null && corte >= parte / 2;
        const largura = corte === null ? parte : Math.max(corte, parte - corte);
        // O texto só aparece quando cabe: abaixo de 8% some no celular, abaixo de 3% some em todas as telas.
        return (
          <div
            key={id}
            data-testid={`parte-${id}`}
            className={`flex min-w-0 items-center overflow-hidden whitespace-nowrap text-xs font-bold text-na-barra md:text-sm ${id === "sobrou" ? "justify-end" : ""} ${cor}`}
            style={{ flex: `${valor} 0 0px` }}
          >
            {largura >= 3 && (
              <span
                // Margem no texto, e não na parte, para não mudar a proporção da barra.
                style={corte === null ? undefined : { [antes ? "marginRight" : "marginLeft"]: `${((parte - largura) / parte) * 100}%` }}
                className={`${largura < 8 ? "hidden md:inline" : ""} ${largura < 20 ? "flex-1 text-center" : "px-3"}`}
              >
                {textoDoPercentual((valor / receitas) * 100)}
                {largura >= 20 && <span className="hidden md:inline"> {rotulo}</span>}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );

  if (!comRisco) return <div className="mt-4">{barra}</div>;
  return (
    <div className="relative mt-1.5 pt-5">
      {barra}
      <div data-testid="risco-limite" aria-hidden="true" style={{ left: `${posicao}%` }} className="absolute -bottom-1 top-4 w-[3px] -translate-x-1/2 rounded-full bg-texto ring-2 ring-superficie" />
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
  receitas: { rotulo: "Receitas", texto: "text-texto", marca: "bg-texto" },
  despesas: { rotulo: "Despesas", texto: "text-despesa", marca: "bg-barra-despesa" },
  investimentos: { rotulo: "Investimentos", texto: "text-investimento", marca: "bg-barra-investimento" },
  saldo: { rotulo: "Sobrou", texto: "text-receita", marca: "bg-barra-receita" },
};
const SALDO_NEGATIVO = { ...ESTILO.saldo, rotulo: "Faltou", texto: "text-despesa", marca: "bg-barra-despesa" };

function Total({ id, valor }: { id: IdTotal; valor: number }) {
  const { oculto } = useValoresVisiveis();
  const estilo = id === "saldo" && valor < 0 ? SALDO_NEGATIVO : ESTILO[id];

  return (
    <div data-testid={`indicador-${id}`}>
      <p className="flex items-center gap-1.5 text-xs font-medium text-texto-suave">
        <span className={`size-2 rounded-xs ${estilo.marca}`} aria-hidden="true" />
        {estilo.rotulo}
      </p>
      <div data-testid={`valor-${id}`} className={`whitespace-nowrap text-base font-bold tabular-nums ${estilo.texto}`}>
        <ValorAnimado valor={id === "saldo" ? Math.abs(valor) : valor} oculto={oculto} />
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
            <Total id="saldo" valor={saldo} />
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

      {carregando && !filtrado && <div data-testid="lugar-da-barra" aria-hidden="true" className="mt-6.5 h-10 rounded-xl bg-espuma" />}
      {comBarra && <BarraDaReceita receitas={receitas} despesas={despesas} investimentos={investimentos} saldo={saldo} limite={limite} />}
      {comBarra && passou > 0 && (
        <p data-testid="aviso-passou" className="mt-2 text-sm font-semibold text-despesa">
          Você gastou e investiu {formatarValor(passou, { oculto })} a mais do que recebeu.
        </p>
      )}
    </section>
  );
}
