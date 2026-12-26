import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { formatarPercentual, formatarValor, PERCENTUAL_OCULTO } from "../Utils/formatarValor";
import type { TotaisDoMes } from "../Utils/historicoTotais";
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
  /** Meses até o do Período, que é o último; vazio em "Todos os meses". */
  historico?: TotaisDoMes[];
  /** Com filtro de tipo faltam receitas ou saídas, e a barra da receita não aparece. */
  filtrado?: boolean;
  /** Antes de os dados chegarem, guarda o lugar da barra, do histórico e dos botões, para a tela não pular. */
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
      <div data-testid="barra-receita" className="mt-4 flex h-10 items-center rounded-xl bg-borda px-3 text-sm font-bold text-texto-suave md:mt-5">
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

  if (!comRisco) return <div className="mt-4 md:mt-5">{barra}</div>;
  return (
    <div className="relative mt-3 pt-5">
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
    <p data-testid="limite-total" className="mt-2.5 text-sm text-texto-suave">
      Você quer gastar até <strong className="text-texto">{daReceita || emReais}</strong>
      {daReceita && emReais && ` (${emReais})`}.
      {limite === null && " O valor aparece quando houver receita lançada."}
      {limite !== null && !oculto && (
        <strong className={COR_DO_LIMITE[situacao]}>
          {" "}
          {situacao === "passou" ? `Passou ${formatarValor(gasto - limite)}.` : `Ainda restam ${formatarValor(limite - gasto)}.`}
        </strong>
      )}
      {daReceita && receita.doMesAnterior && ` A conta usa a receita de ${nomeCurto(receita.mes)}, que ainda é maior.`}
    </p>
  );
}

const ESTILO: Record<IdTotal, { rotulo: string; texto: string; forte: string; fraca: string }> = {
  receitas: { rotulo: "Receitas", texto: "text-texto", forte: "bg-texto", fraca: "bg-texto/25" },
  despesas: { rotulo: "Despesas", texto: "text-despesa", forte: "bg-barra-despesa", fraca: "bg-barra-despesa/25" },
  investimentos: { rotulo: "Investimentos", texto: "text-investimento", forte: "bg-barra-investimento", fraca: "bg-barra-investimento/25" },
  saldo: { rotulo: "Saldo final", texto: "text-receita", forte: "bg-barra-receita", fraca: "bg-barra-receita/25" },
};
const SALDO_NEGATIVO = { ...ESTILO.saldo, texto: "text-despesa", forte: "bg-barra-despesa", fraca: "bg-barra-despesa/25" };

const estiloDo = (id: IdTotal, valor: number) => (id === "saldo" && valor < 0 ? SALDO_NEGATIVO : ESTILO[id]);

function comparar(id: IdTotal, historico: TotaisDoMes[], oculto: boolean) {
  const [anterior, atual] = historico.slice(-2);
  const mes = nomeCurto(anterior.chave);
  if (!anterior.receitas && !anterior.despesas && !anterior.investimentos) return `Nada lançado em ${mes}`;
  const diferenca = Math.round((atual[id] - anterior[id]) * 100) / 100;
  if (diferenca === 0) return `Igual a ${mes}`;
  return `${formatarValor(Math.abs(diferenca), { oculto })} a ${diferenca > 0 ? "mais" : "menos"} que ${mes}`;
}

function Total({ id, valor, historico, carregando }: { id: IdTotal; valor: number; historico: TotaisDoMes[]; carregando: boolean }) {
  const { oculto } = useValoresVisiveis();
  const estilo = estiloDo(id, valor);
  const maior = Math.max(...historico.map((mes) => Math.abs(mes[id])));

  return (
    <div
      data-testid={`indicador-${id}`}
      className="min-w-0 border-b border-borda py-3 last:border-b-0 last:pb-0 md:border-b-0 md:py-0 xl:border-l xl:px-5 xl:first:border-l-0 xl:first:pl-0 xl:last:pr-0"
    >
      <div className="flex items-end justify-between gap-3">
        <div className="shrink-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-texto-suave">
            <span className={`size-2.5 rounded-xs ${estilo.forte}`} aria-hidden="true" />
            {estilo.rotulo}
          </p>
          <div data-testid={`valor-${id}`} className={`whitespace-nowrap tabular-nums text-xl font-bold tracking-tight 2xl:text-2xl ${estilo.texto}`}>
            <ValorAnimado valor={valor} oculto={oculto} />
          </div>
        </div>
        {carregando && <div aria-hidden="true" className="h-11 w-24 rounded-md bg-espuma" />}
        {historico.length > 0 && (
          <ul data-testid={`historico-${id}`} aria-label={`${estilo.rotulo} nos últimos ${historico.length} meses`} className="flex h-11 w-24 min-w-0 items-end gap-1">
            {historico.map((mes, indice) => {
              const doMes = estiloDo(id, mes[id]);
              const texto = `${nomeCurto(mes.chave)}: ${formatarValor(mes[id], { oculto })}`;
              return (
                <li
                  key={mes.chave}
                  className={`flex min-h-0.5 flex-1 rounded-t-xs ${indice === historico.length - 1 ? doMes.forte : doMes.fraca}`}
                  style={{ height: `${maior > 0 ? (Math.abs(mes[id]) / maior) * 100 : 0}%` }}
                >
                  {/* Rótulo em vez de texto escondido: o WAVE mede a cor do texto escondido sobre a barra e acusa contraste baixo. */}
                  <span role="img" aria-label={texto} title={texto} className="flex-1" />
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {carregando && <p aria-hidden="true" className="mt-1.5 text-xs">&nbsp;</p>}
      {historico.length > 1 && (
        <p data-testid={`comparacao-${id}`} className="mt-1.5 text-xs text-texto-suave">
          {comparar(id, historico, oculto)}
        </p>
      )}
    </div>
  );
}

/** Totais da Visão geral: para onde foi a receita do mês e cada total com os últimos meses. */
export function FaixaTotais({
  receitas,
  despesas,
  investimentos,
  saldo,
  quantidadeLancamentos,
  mes,
  historico = [],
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
  const meses = carregando ? [] : historico;
  const passou = Math.round(-saldo * 100) / 100;
  const esperandoApi = carregando || atualizando;
  const lancamentos = `${quantidadeLancamentos} ${quantidadeLancamentos === 1 ? "lançamento" : "lançamentos"}`;

  return (
    <section data-testid="indicadores" aria-label="Totais do mês" className="rounded-2xl border border-borda bg-superficie p-4 shadow-lg shadow-abismo/25 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div>
          <h2 className="titulo-degrade text-lg font-bold tracking-tight">
            Resumo de {mes === "todos" ? "todos os meses" : dayjs(`${mes}-01`).locale("pt-br").format("MMMM")}
          </h2>
          <p data-testid="resumo-lancamentos" className="mt-0.5 text-sm text-texto-suave">
            {comBarra ? `${lancamentos}. Para onde foi o que entrou:` : lancamentos}
          </p>
        </div>
        {(esperandoApi || onDefinirLimites || onExportar || onImposto) && (
          <div className="flex flex-wrap gap-2">
            {(esperandoApi || onDefinirLimites) && <Button label="Definir limites" variant="acao" disabled={!onDefinirLimites} onClick={() => onDefinirLimites?.()} />}
            {(esperandoApi || onExportar) && <Button label="Exportar" variant="acao" disabled={!onExportar} onClick={() => onExportar?.()} />}
            {onImposto && <Button label="Imposto de renda" variant="acao" onClick={onImposto} />}
          </div>
        )}
      </div>

      {carregando && !filtrado && <div data-testid="lugar-da-barra" aria-hidden="true" className="mt-8 mb-7.5 h-10 rounded-xl bg-espuma" />}
      {comBarra && <BarraDaReceita receitas={receitas} despesas={despesas} investimentos={investimentos} saldo={saldo} limite={limite} />}
      {comBarra && passou > 0 && (
        <p data-testid="aviso-passou" className="mt-2 text-sm font-semibold text-despesa">
          As saídas passaram {formatarValor(passou, { oculto })} do que entrou.
        </p>
      )}

      {limite && <FraseDoLimite limite={limite} />}

      <div data-testid="grade-totais" className="mt-2 grid grid-cols-1 md:mt-5 md:grid-cols-2 md:gap-x-10 md:gap-y-5 xl:grid-cols-4 xl:gap-x-0">
        <Total id="receitas" valor={receitas} historico={meses} carregando={carregando} />
        <Total id="despesas" valor={despesas} historico={meses} carregando={carregando} />
        <Total id="investimentos" valor={investimentos} historico={meses} carregando={carregando} />
        <Total id="saldo" valor={saldo} historico={meses} carregando={carregando} />
      </div>
    </section>
  );
}
