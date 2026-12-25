import { Brilho } from "./Brilho";
import { useState } from "react";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { BarChart, XAxis, Bar, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

import { CardSecao } from "./CardSecao";
import { ValorAnimado } from "./ValorAnimado";
import { IconeCartao } from "./IconeCartao";
import { IconeFatura } from "./IconesSecao";
import { MesesDoGrafico } from "./MesesDoGrafico";
import { MonthPicker } from "./MonthPicker";
import type { CartaoResponse } from "../Services/CartaoService";
import { TickEixoMoeda } from "./TickEixoMoeda";
import { cores } from "../theme/cores";
import { indiceDoClique } from "../Utils/colunaClicada";
import { dataComDiaDaSemana, motivoDoAdiamento } from "../Utils/diasUteis";
import { somarCompras, type FaturaPorCartao } from "../Utils/fatura";
import { formatarValor } from "../Utils/formatarValor";
import { imagemDoCartao } from "../Utils/imagemDoCartao";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { opacidadeDoMes } from "../Utils/opacidadeDoMes";

const LARGURA_MINIMA_MES_FATURA = 28;

interface CardFaturaProps {
  cartoes: CartaoResponse[];
  faturasPorCartao: FaturaPorCartao[];
  historicoFaturas: Array<{ chave: string; mes: string; total: number }>;
  mesFaturaSelecionado: string;
  setMesFaturaSelecionado: (mes: string) => void;
  loadingFaturas: boolean;
  totalFaturaAtual: number;
  quantidadeItensFatura: number;
  onParceladas: () => void;
  onGerenciarCartoes: () => void;
}

/** Card Fatura do mês: total, gráfico por mês, seus cartões e extrato do cartão escolhido. */
export function CardFatura({
  cartoes,
  faturasPorCartao,
  historicoFaturas,
  mesFaturaSelecionado,
  setMesFaturaSelecionado,
  loadingFaturas,
  totalFaturaAtual,
  quantidadeItensFatura,
  onParceladas,
  onGerenciarCartoes,
}: CardFaturaProps) {
  const { oculto } = useValoresVisiveis();
  const [cartaoSelecionadoId, setCartaoSelecionadoId] = useState<number | null>(null);

  const mesFatura = dayjs(`${mesFaturaSelecionado}-01`).locale("pt-br").format("MMMM [de] YYYY");

  const totalPago = somarCompras(faturasPorCartao.flatMap((fatura) => fatura.compras).filter((compra) => compra.paga));

  // Se nenhum cartão foi escolhido, mostra o primeiro por padrão.
  const cartaoAtivoId = cartaoSelecionadoId ?? cartoes[0]?.id ?? null;

  return (
    <CardSecao
      variante="escura"
      className="min-w-0"
      sobretitulo="Cartões de crédito"
      titulo="Fatura do mês"
      icone={<IconeFatura />}
      descricao={<span data-testid="mes-fatura-titulo" className="inline-block first-letter:uppercase">{mesFatura}</span>}
      acoes={
        <>
          <div className="flex flex-col gap-1 text-[11px] font-medium text-white/80">
            <span id="rotulo-mes-fatura">Mês da fatura</span>
            <MonthPicker
              id="select-mes-fatura"
              value={mesFaturaSelecionado}
              onChange={setMesFaturaSelecionado}
              isMesDisponivel={() => true}
              permiteAnoSeguinte={(ano) => ano < dayjs().year() + 5}
              permiteTodos={false}
              ariaLabelledby="rotulo-mes-fatura"
            />
          </div>
          <button
            onClick={onParceladas}
            className="alvo-toque inline-flex items-center justify-center rounded-lg bg-white px-3 py-2 text-xs font-bold text-abismo shadow-sm transition hover:bg-espuma focus:outline-none focus:ring-4 focus:ring-white/20"
          >
            Parceladas
            <span className="ml-1.5">→</span>
          </button>
          <button
            onClick={onGerenciarCartoes}
            className="botao-cheio alvo-toque inline-flex items-center justify-center rounded-lg bg-tinta px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-tinta-escura focus:outline-none focus:ring-4 focus:ring-white/20"
          >
            Gerenciar cartões
            <span className="ml-1.5">→</span>
          </button>
        </>
      }
    >
      <div data-testid="conteudo-fatura" className="grid h-full grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
        {/* Total de todos os cartões */}
        <div className="flex flex-col gap-1 rounded-xl bg-espuma px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-abismo">Total gasto em todos os cartões neste mês</p>

            <p data-testid="total-fatura" className="whitespace-nowrap tabular-nums text-2xl font-bold tracking-tight text-despesa">
              {loadingFaturas ? "Carregando..." : <ValorAnimado valor={totalFaturaAtual} oculto={oculto} />}
            </p>

            {!loadingFaturas && totalPago > 0 && (
              <p data-testid="total-pago-fatura" className="text-sm font-semibold text-receita">
                {formatarValor(totalPago, { oculto })} em parcelas já pagas
              </p>
            )}
          </div>

          <p className="shrink-0 text-xs text-abismo/70 sm:text-right">
            {loadingFaturas
              ? "Buscando faturas..."
              : `${quantidadeItensFatura} ${quantidadeItensFatura === 1 ? "lançamento" : "lançamentos"} neste mês`}
          </p>
        </div>

        {/* Planejamento */}
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-bold text-abismo">Fatura total por mês</h3>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-texto-suave">Planejamento</p>
          </div>
          <div className="w-full overflow-x-auto">
          <div data-testid="grafico-fatura" className="h-44 w-full sm:h-40 [&_:focus:not(:focus-visible)]:outline-none" style={{ minWidth: historicoFaturas.length * LARGURA_MINIMA_MES_FATURA }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={historicoFaturas}
                margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
                style={{ cursor: "pointer" }}
                onClick={(estado, evento) => {
                  const indice = indiceDoClique(evento, estado?.activeIndex, 66, 8, historicoFaturas.length);
                  const item = indice === null ? undefined : historicoFaturas[indice];
                  if (item) setMesFaturaSelecionado(item.chave);
                }}
              >
                <XAxis dataKey="mes" tickLine={false} axisLine={false} minTickGap={6} interval="preserveStartEnd" tick={{ fill: cores["texto-suave"], fontSize: 11 }} />
                <YAxis
                  width={66}
                  tickLine={false}
                  axisLine={false}
                  tick={<TickEixoMoeda />}
                />
                <Tooltip formatter={(valor) => formatarValor(Number(valor), { oculto })} contentStyle={{ borderRadius: 12, borderColor: cores.borda }} />
                <Bar dataKey="total" name="Fatura total" fill={cores.despesa} radius={[6, 6, 0, 0]} maxBarSize={36}>
                  {historicoFaturas.map((item) => (
                    <Cell key={item.chave} fillOpacity={opacidadeDoMes(item.chave, mesFaturaSelecionado)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          </div>
          <MesesDoGrafico
            testId="meses-fatura"
            rotulo="Escolher mês no gráfico Fatura total por mês"
            meses={historicoFaturas.map((item) => ({ chave: item.chave }))}
            selecionado={mesFaturaSelecionado}
            onEscolher={setMesFaturaSelecionado}
          />
        </div>

        {/* Seletor de cartões */}
        <div className="border-t border-borda pt-4">
          <div className="mb-2">
            <h3 className="text-sm font-bold text-abismo">Seus cartões</h3>
            <p className="text-xs text-texto-suave">Selecione um cartão para consultar os lançamentos da fatura.</p>
          </div>

          {cartoes.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {cartoes.map((cartao) => {
                const selecionado = cartaoAtivoId === cartao.id;

                const faturaCartao = faturasPorCartao.find((fatura) => fatura.cartaoId === cartao.id);

                return (
                  <button
                    key={cartao.id}
                    type="button"
                    onClick={() => setCartaoSelecionadoId(cartao.id)}
                    className={`flex items-center gap-2.5 rounded-lg border p-2 text-left transition ${
                      selecionado
                        ? "border-receita bg-receita/15 ring-2 ring-receita/40"
                        : "border-borda bg-white hover:border-receita hover:bg-receita/10"
                    }`}
                  >
                    <Brilho>
                      {imagemDoCartao(cartao.imagem) ? (
                        <img
                          src={imagemDoCartao(cartao.imagem)}
                          alt={`Cartão ${cartao.nome}`}
                          className="h-9 w-12 shrink-0 rounded-md object-contain"
                        />
                      ) : (
                        <IconeCartao />
                      )}
                    </Brilho>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-abismo" title={cartao.nome}>
                        {cartao.nome}
                      </p>

                      <p className="text-xs text-texto-suave">{formatarValor(faturaCartao?.total ?? 0, { oculto })}</p>
                    </div>

                    <div
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        selecionado ? "border-receita bg-receita text-abismo" : "border-borda"
                      }`}
                    >
                      {selecionado && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          className="h-2.5 w-2.5"
                        >
                          <path d="m5 12 4 4L19 6" />
                        </svg>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-borda p-4 text-center text-sm text-texto-suave">
              Nenhum cartão cadastrado.
            </p>
          )}
        </div>

        </div>

        <div className="flex min-h-0 min-w-0 flex-col gap-4">
        {/* Lançamentos do cartão selecionado */}
        {cartaoAtivoId !== null && (
          <div className="flex min-h-0 flex-1 flex-col border-t border-borda pt-4 lg:border-t-0 lg:pt-0">
            {(() => {
              const cartao = cartoes.find((item) => item.id === cartaoAtivoId);

              const fatura = faturasPorCartao.find((item) => item.cartaoId === cartaoAtivoId);

              if (!cartao) return null;

              const motivo = fatura ? motivoDoAdiamento(fatura.vencimento) : null;

              return (
                <>
                  {/* Cabeçalho da fatura */}
                  <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-borda bg-espuma/50 px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-texto-suave">Extrato do cartão</p>

                      <h3 className="truncate text-base font-bold text-abismo">{cartao.nome}</h3>

                      <p className="text-xs text-abismo/65">
                        {loadingFaturas
                          ? "Atualizando lançamentos..."
                          : `${fatura?.compras.length ?? 0} ${fatura?.compras.length === 1 ? "lançamento" : "lançamentos"} nesta fatura`}
                      </p>

                      {!loadingFaturas && fatura && (
                        <p data-testid="pagamento-fatura" className="mt-1 text-xs text-abismo/65">
                          <span className="font-semibold text-abismo">Pagar até {dataComDiaDaSemana(fatura.pagamento)}</span>
                          {motivo && <span className="block">{motivo}</span>}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-[11px] font-medium text-abismo/65">Total da fatura</p>

                      <p className="text-xl font-bold tracking-tight text-abismo"><ValorAnimado valor={fatura?.total ?? 0} oculto={oculto} /></p>
                    </div>
                  </div>

                  {/* Lista de compras */}
                  {loadingFaturas ? (
                    <div className="space-y-2">
                      {[...Array(3)].map((_, index) => (
                        <div key={index} className="flex animate-pulse items-center gap-3 rounded-lg border border-borda p-3">
                          <div className="h-8 w-8 shrink-0 rounded-lg bg-borda/30" />

                          <div className="flex-1 space-y-2">
                            <div className="h-3.5 w-2/3 rounded bg-borda/30" />
                            <div className="h-3 w-1/3 rounded bg-espuma" />
                          </div>

                          <div className="h-4 w-16 rounded bg-borda/30" />
                        </div>
                      ))}
                    </div>
                  ) : fatura && fatura.compras.length > 0 ? (
                    <div className="flex min-h-0 flex-1 flex-col">
                      <div className="mb-2 flex items-center justify-between px-1">
                        <p className="text-sm font-semibold text-abismo">Compras da fatura</p>

                        <p className="text-xs text-texto-suave">
                          {fatura.compras.length} {fatura.compras.length === 1 ? "compra" : "compras"}
                        </p>
                      </div>

                      <div className="relative flex-1 lg:min-h-60">
                        {/* No computador a lista rola dentro do card, e por isso recebe o foco do teclado. */}
                        <div
                          role="group"
                          aria-label={`Compras da fatura ${cartao.nome}`}
                          tabIndex={0}
                          className="space-y-1.5 rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-tinta/30 lg:absolute lg:inset-0 lg:overflow-y-auto lg:pr-1"
                        >
                          {fatura.compras.map((compra) => {
                            const isParcela = compra.origem === "parcela";

                            return (
                              <div
                                key={`${compra.origem}-${compra.id}`}
                                className="flex items-center justify-between gap-3 rounded-lg border border-borda bg-white px-3 py-2 transition duration-200 hover:border-tinta hover:bg-espuma"
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <div className={`h-8 w-1 shrink-0 rounded-full ${isParcela ? "bg-despesa" : "bg-receita"}`} />

                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-abismo">{compra.descricaoCompra}</p>

                                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                      <span
                                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                          isParcela ? "bg-despesa/10 text-despesa-escura" : "bg-receita/10 text-receita"
                                        }`}
                                      >
                                        {isParcela ? "Parcela" : "Compra à vista"}
                                      </span>

                                      {compra.paga && (
                                        <span className="rounded bg-receita/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-receita">
                                          Paga
                                        </span>
                                      )}

                                      <span className="text-xs text-texto-suave">
                                        Data da compra: {dayjs(compra.dataCompra).format("DD/MM/YYYY")}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <p className="shrink-0 text-sm font-bold text-abismo">{formatarValor(compra.valor, { oculto })}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-borda bg-espuma px-4 py-6 text-center">
                      <p className="font-semibold text-abismo">Nenhuma compra encontrada</p>

                      <p className="mt-1 text-sm text-texto-suave">Não há compras neste cartão na fatura de {mesFatura}.</p>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}

        {!loadingFaturas && faturasPorCartao.length === 0 && (
          <p className="rounded-lg border border-dashed border-borda px-4 py-3 text-center text-sm text-texto-suave">
            Nenhuma compra nas faturas de {mesFatura}.
          </p>
        )}
        </div>
      </div>
    </CardSecao>
  );
}
