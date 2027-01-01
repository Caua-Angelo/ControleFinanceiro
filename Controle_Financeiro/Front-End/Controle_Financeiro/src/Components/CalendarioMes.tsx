import { useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useDialogo } from "../Utils/useDialogo";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import {
  agruparPorDia,
  etiquetasDoDia,
  semanasDoMes,
  valorCurto,
  type LancamentoDoDia,
  type TipoEtiqueta,
} from "../Utils/calendario";
import { motivoDoAdiamento, nomeDoFeriado } from "../Utils/diasUteis";
import type { PagamentoDeFatura } from "../Utils/fatura";
import { formatarValor } from "../Utils/formatarValor";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { Button } from "./Button";
import { ICONES } from "./iconesAcao";
import { EtiquetaPrevisto } from "./EtiquetaPrevisto";
import { Informacao } from "./Informacao";

interface CalendarioMesProps {
  /** Mês no formato YYYY-MM. */
  mes: string;
  lancamentos: LancamentoDoDia[];
  /** Faturas pagas no mês. Aparecem no calendário, mas não contam como lançamento. */
  pagamentos?: PagamentoDeFatura[];
  /** Hoje, "YYYY-MM-DD". */
  hoje: string;
  /** No celular o calendário vira uma lista por dia, só com os dias que têm lançamento ou fatura. */
  modoLista?: boolean;
  /** Cadastro de uma transação no dia escolhido, "YYYY-MM-DD". */
  onNovaNoDia: (data: string) => void;
  /** Edição de um lançamento do dia. */
  onEditar: (item: LancamentoDoDia) => void;
  /** Nova transação com a devolução marcada, a partir de uma despesa do dia. */
  onRegistrarDevolucao?: (item: LancamentoDoDia) => void;
}

const DIAS_DA_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const ESTILO_DA_ETIQUETA: Record<TipoEtiqueta, { rotulo: string; valor: string; texto: string; ponto: string }> = {
  entrada: { rotulo: "Receita", valor: "text-receita-escura", texto: "text-receita", ponto: "bg-barra-receita" },
  saida: { rotulo: "Despesa", valor: "text-despesa-escura", texto: "text-despesa", ponto: "bg-barra-despesa" },
  investimento: { rotulo: "Investimento", valor: "text-investimento-escuro", texto: "text-investimento", ponto: "bg-barra-investimento" },
  // Também é despesa; o que a diferencia é o ícone de cartão.
  cartao: { rotulo: "Cartão", valor: "text-despesa-escura", texto: "text-despesa", ponto: "bg-barra-despesa" },
  // Dinheiro de uma despesa que voltou: verde e com "+".
  devolucao: { rotulo: "Devolução", valor: "text-receita-escura", texto: "text-receita", ponto: "bg-barra-receita" },
};

function MiniCartao() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true" className="mr-1 inline-block size-3 shrink-0 -translate-y-px text-texto-suave">
      <rect x="2" y="5" width="20" height="14" rx="3" />
      <path d="M2 10h20" />
    </svg>
  );
}

function descreverQuantidade(quantidade: number) {
  return `${quantidade} ${quantidade === 1 ? "transação" : "transações"}`;
}

/**
 * "sem transações", "2 lançamentos" ou "1 fatura para pagar, 2 lançamentos". No dia que já passou, só "1 fatura".
 * A fatura toda paga é "1 fatura paga", nunca "para pagar".
 */
function descreverDia(lancamentos: number, faturas: PagamentoDeFatura[], passou: boolean) {
  const abertas = faturas.filter((fatura) => !fatura.paga).length;
  const pagas = faturas.length - abertas;
  const partes = [
    abertas > 0 && `${abertas} ${abertas === 1 ? "fatura" : "faturas"}${passou ? "" : " para pagar"}`,
    pagas > 0 && `${pagas} ${pagas === 1 ? "fatura paga" : "faturas pagas"}`,
    lancamentos > 0 && descreverQuantidade(lancamentos),
  ].filter(Boolean);
  return partes.length === 0 ? "sem transações" : partes.join(", ");
}

/** O valor da fatura: "Paga" quando foi toda paga, ou o que falta quando parte já foi paga. */
function ValorDaFatura({ pagamento }: { pagamento: PagamentoDeFatura }) {
  const { oculto } = useValoresVisiveis();
  if (pagamento.paga) return <>Paga</>;
  if (pagamento.falta < pagamento.total) return <>Faltam {formatarValor(pagamento.falta, { oculto })}</>;
  return <>{formatarValor(pagamento.total, { oculto })}</>;
}

function EtiquetaFatura({ pagamento }: { pagamento: PagamentoDeFatura }) {
  return (
    <span data-tipo="fatura" title={`Fatura ${pagamento.cartaoNome}`} className="block w-full min-w-0 rounded-md bg-barra-tinta/15 px-1.5 py-0.5 text-left text-[11px] leading-snug text-texto">
      <span className="block truncate font-medium">Fatura {pagamento.cartaoNome}</span>
      <span className="block truncate font-bold tabular-nums">
        <ValorDaFatura pagamento={pagamento} />
      </span>
    </span>
  );
}

function LinhaFatura({ pagamento }: { pagamento: PagamentoDeFatura }) {
  const motivo = motivoDoAdiamento(pagamento.vencimento);
  return (
    <li data-tipo="fatura" className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="flex min-w-0 items-baseline gap-2">
        <span className="h-2 w-2 shrink-0 rounded-sm bg-tinta-escura" aria-hidden="true" />
        <span className="min-w-0">
          <span className="block font-semibold text-texto wrap-break-word">
            Fatura {pagamento.cartaoNome} de {dayjs(`${pagamento.mes}-01`).locale("pt-br").format("MMMM")}
          </span>
          {motivo && <span className="block text-xs text-texto-suave">{motivo}</span>}
        </span>
      </span>
      <span className="shrink-0 whitespace-nowrap tabular-nums font-bold text-tinta-escura">
        <ValorDaFatura pagamento={pagamento} />
      </span>
    </li>
  );
}

function Etiqueta({ item }: { item: LancamentoDoDia }) {
  const estilo = ESTILO_DA_ETIQUETA[item.tipo];
  const { oculto } = useValoresVisiveis();
  return (
    <span data-tipo={item.tipo} title={item.descricao} className="@container block w-full text-[11px] leading-tight">
      {/* Nome e valor na mesma linha quando o dia é largo o bastante. */}
      <span className="flex flex-col px-1 py-px @min-[104px]:flex-row @min-[104px]:items-baseline @min-[104px]:justify-between @min-[104px]:gap-1.5">
        <span className="min-w-0 truncate font-medium text-texto">
          {item.tipo === "cartao" && <MiniCartao />}
          {item.descricao}
        </span>
        <span className={`shrink-0 whitespace-nowrap font-bold tabular-nums ${estilo.valor}`}>{valorCurto(item, { oculto })}</span>
      </span>
    </span>
  );
}

interface LinhaLancamentoProps {
  item: LancamentoDoDia;
  onEditar: (item: LancamentoDoDia) => void;
  onRegistrarDevolucao?: (item: LancamentoDoDia) => void;
}

function LinhaLancamento({ item, onEditar, onRegistrarDevolucao }: LinhaLancamentoProps) {
  const estilo = ESTILO_DA_ETIQUETA[item.tipo];
  const { oculto } = useValoresVisiveis();
  return (
    <li data-tipo={item.tipo} className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onEditar(item)}
        className="-ml-2 flex min-h-10 min-w-0 flex-1 items-center justify-between gap-3 rounded-lg px-2 py-2 text-left text-sm transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
      >
        <span className="sr-only">Editar </span>
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${estilo.ponto}`} aria-hidden="true" />
            <span className="truncate text-texto">{item.descricao}</span>
            <span className={`shrink-0 text-xs font-medium ${estilo.texto}`}>{estilo.rotulo}</span>
          </span>
        </span>
        <span className={`shrink-0 whitespace-nowrap tabular-nums font-bold ${estilo.texto}`}>{valorCurto(item, { oculto })}</span>
      </button>
      {onRegistrarDevolucao && item.podeDevolver && (
        <button
          type="button"
          onClick={() => onRegistrarDevolucao(item)}
          aria-label={`Registrar devolução de "${item.descricao}"`}
          title="Registrar devolução"
          className="alvo-toque flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-receita text-receita transition hover:bg-receita/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
        >
          {ICONES.devolucao}
        </button>
      )}
    </li>
  );
}

/** Tudo de um dia que não coube no quadrinho dele. */
function JanelaDoDia({ titulo, etiqueta, onFechar, children }: { titulo: string; etiqueta: ReactNode; onFechar: () => void; children: ReactNode }) {
  const { dialogo, fechar } = useDialogo({ onFechar });
  return createPortal(
    <div ref={dialogo} tabIndex={-1} role="dialog" aria-modal="true" aria-label={titulo} className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-4 outline-none backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-superficie p-5 shadow-2xl">
        <div className="mb-2 flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="titulo-degrade text-lg font-bold">{titulo}</h2>
            {etiqueta}
          </div>
          <button type="button" aria-label="Fechar" onClick={fechar} className="alvo-toque flex size-8 items-center justify-center rounded-md text-xl text-texto-suave hover:bg-espuma hover:text-texto">×</button>
        </div>
        <ul className="divide-y divide-borda/50">{children}</ul>
      </div>
    </div>,
    document.body,
  );
}

const SEM_PAGAMENTOS: PagamentoDeFatura[] = [];

export function CalendarioMes({ mes, lancamentos, pagamentos = SEM_PAGAMENTOS, hoje, modoLista = false, onNovaNoDia, onEditar, onRegistrarDevolucao }: CalendarioMesProps) {
  const [diaAberto, setDiaAberto] = useState<string | null>(null);
  const [diaSelecionado, setDiaSelecionado] = useState<string | null>(() => (hoje.startsWith(mes) ? hoje : null));

  const semanas = useMemo(() => semanasDoMes(mes), [mes]);
  const porDia = useMemo(() => agruparPorDia(lancamentos), [lancamentos]);

  const faturasPorDia = useMemo(() => agruparPorDia(pagamentos), [pagamentos]);

  const dataExtensa = (data: string) => dayjs(data).locale("pt-br").format("D [de] MMMM");
  const lancamentosDoSelecionado = diaSelecionado ? porDia.get(diaSelecionado) ?? [] : [];
  const faturasDoSelecionado = diaSelecionado ? faturasPorDia.get(diaSelecionado) ?? [] : [];
  const feriadoDoSelecionado = diaSelecionado ? nomeDoFeriado(diaSelecionado) : null;

  // Uma vez por dia, ao lado da data. A fatura não é transação, então um dia só com ela não leva a etiqueta.
  const previsto = (data: string) => porDia.has(data) && <EtiquetaPrevisto data={data} hoje={hoje} className="normal-case" />;

  const cabecalho = (
    <div className="mb-4">
      <div className="flex items-center gap-1 text-texto-suave">
        <h2 className="titulo-degrade text-lg font-bold tracking-tight sm:text-xl">Calendário de transações</h2>
        {lancamentos.some((item) => item.tipo === "cartao") && (
          <Informacao sobre="as compras no cartão">Compras no cartão aparecem sem o sinal de menos, porque o dinheiro só sai no dia de pagar a fatura.</Informacao>
        )}
      </div>
    </div>
  );

  if (modoLista) {
    const dias = [...new Set([...porDia.keys(), ...faturasPorDia.keys()])].sort();
    return (
      <section data-testid="calendario-lista" className="rounded-2xl bg-superficie p-4 shadow-lg shadow-abismo/25">
        {cabecalho}
        {dias.length === 0 ? (
          <p className="rounded-lg border border-dashed border-borda px-4 py-6 text-center text-sm text-texto-suave">Nenhuma transação neste mês.</p>
        ) : (
          <ol className="divide-y divide-borda/50">
            {dias.map((data) => (
              <li key={data} data-testid="dia-lista" className="py-3 last:pb-0">
                <h3 className="flex items-center gap-2 text-sm font-bold capitalize text-texto">
                  {dayjs(data).locale("pt-br").format("ddd, DD/MM")}
                  {data === hoje && <span className="rounded-full bg-tinta px-2 py-0.5 text-[11px] font-bold uppercase text-white">Hoje</span>}
                  {nomeDoFeriado(data) && <span className="rounded-full bg-aviso-fundo px-2 py-0.5 text-[11px] font-semibold normal-case text-aviso">{nomeDoFeriado(data)}</span>}
                  {previsto(data)}
                </h3>
                <ul className="divide-y divide-borda">
                  {faturasPorDia.get(data)?.map((pagamento) => (
                    <LinhaFatura key={pagamento.chave} pagamento={pagamento} />
                  ))}
                  {porDia.get(data)?.map((item) => (
                    <LinhaLancamento key={item.chave} item={item} onEditar={onEditar} onRegistrarDevolucao={onRegistrarDevolucao} />
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
      </section>
    );
  }

  return (
    <section data-testid="calendario" className="rounded-2xl bg-superficie p-4 shadow-lg shadow-abismo/25 sm:p-6">
      {cabecalho}
      <div role="table" aria-label={`Calendário de ${dayjs(`${mes}-01`).locale("pt-br").format("MMMM [de] YYYY")}`}>
        <div role="row" className="grid grid-cols-7 pb-2">
          {DIAS_DA_SEMANA.map((dia) => (
            <span key={dia} role="columnheader" className="px-2 text-[11px] font-bold uppercase tracking-widest text-texto-suave">
              {dia}
            </span>
          ))}
        </div>
        <div>
          {semanas.map((semana, indiceSemana) => (
            <div key={indiceSemana} role="row" data-testid="semana" className="grid grid-cols-7 border-t border-borda/45">
              {semana.map((data, indiceDia) => {
                if (!data) return <span key={`vazio-${indiceDia}`} role="cell" aria-hidden="true" data-testid="dia-vazio" className="min-h-20" />;

                const doDia = porDia.get(data) ?? [];
                const faturasDoDia = faturasPorDia.get(data) ?? [];
                const { faturas, visiveis, restantes } = etiquetasDoDia(doDia, faturasDoDia);
                const feriado = nomeDoFeriado(data);
                const ehHoje = data === hoje;
                const selecionado = data === diaSelecionado;
                const numero = Number(data.slice(8));

                return (
                  <div key={data} role="cell" className="relative">
                    <button
                      type="button"
                      data-testid="dia"
                      data-data={data}
                      aria-pressed={selecionado}
                      aria-current={ehHoje ? "date" : undefined}
                      onClick={() => setDiaSelecionado(data)}
                      className={`flex h-full min-h-20 w-full flex-col gap-0.5 rounded-lg p-1.5 text-left transition focus:outline-none focus-visible:ring-3 focus-visible:ring-barra-tinta ${
                        selecionado ? "bg-barra-tinta/16" : "hover:bg-espuma/60"
                      }`}
                    >
                      <span className="sr-only">{`${dataExtensa(data)}${ehHoje ? ", hoje" : ""}${feriado ? `, feriado (${feriado})` : ""}: ${descreverDia(doDia.length, faturasDoDia, data < hoje)}`}. </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          ehHoje ? "bg-tinta text-white" : doDia.length + faturasDoDia.length > 0 ? "text-texto" : "text-texto-suave"
                        }`}
                      >
                        {numero}
                      </span>
                      {feriado && <span className="w-full px-1 text-[11px] leading-tight font-semibold text-aviso wrap-break-word">{feriado}</span>}
                      {faturas.map((pagamento) => (
                        <EtiquetaFatura key={pagamento.chave} pagamento={pagamento} />
                      ))}
                      {visiveis.map((item) => (
                        <Etiqueta key={item.chave} item={item} />
                      ))}
                    </button>
                    {restantes > 0 && (
                      <button
                        type="button"
                        aria-label={`Ver tudo de ${dataExtensa(data)}, mais ${restantes}`}
                        aria-haspopup="dialog"
                        onClick={() => setDiaAberto(data)}
                        className="absolute top-1.5 right-1.5 min-h-6 min-w-7 rounded-full bg-espuma px-1.5 text-[11px] font-bold text-texto transition hover:bg-tinta hover:text-white focus:outline-none focus-visible:ring-3 focus-visible:ring-tinta"
                      >
                        +{restantes}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {diaAberto && (
        <JanelaDoDia titulo={`Transações de ${dataExtensa(diaAberto)}`} etiqueta={previsto(diaAberto)} onFechar={() => setDiaAberto(null)}>
          {faturasPorDia.get(diaAberto)?.map((pagamento) => <LinhaFatura key={pagamento.chave} pagamento={pagamento} />)}
          {porDia.get(diaAberto)?.map((item) => <LinhaLancamento key={item.chave} item={item} onEditar={(escolhido) => { setDiaAberto(null); onEditar(escolhido); }} onRegistrarDevolucao={onRegistrarDevolucao && ((escolhido) => { setDiaAberto(null); onRegistrarDevolucao(escolhido); })} />)}
        </JanelaDoDia>
      )}

      {diaSelecionado && (
        <div data-testid="lista-do-dia" className="mt-4 rounded-xl bg-espuma/45 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex flex-wrap items-center gap-2 text-sm font-bold text-texto">
              Transações de {dataExtensa(diaSelecionado)}
              {previsto(diaSelecionado)}
            </h3>
            <Button label="+ Nova transação neste dia" variant="acaoSuave" onClick={() => onNovaNoDia(diaSelecionado)} />
          </div>
          {feriadoDoSelecionado && <p className="mt-1 text-sm font-semibold text-aviso">Feriado: {feriadoDoSelecionado}</p>}
          {lancamentosDoSelecionado.length + faturasDoSelecionado.length === 0 ? (
            <p className="mt-1 text-sm text-texto-suave">Nenhuma transação neste dia.</p>
          ) : (
            <ul className="divide-y divide-borda">
              {faturasDoSelecionado.map((pagamento) => (
                <LinhaFatura key={pagamento.chave} pagamento={pagamento} />
              ))}
              {lancamentosDoSelecionado.map((item) => (
                <LinhaLancamento key={item.chave} item={item} onEditar={onEditar} onRegistrarDevolucao={onRegistrarDevolucao} />
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
