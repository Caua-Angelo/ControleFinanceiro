import { Brilho } from "./Brilho";
import { useEffect, useRef, useState } from "react";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { BarChart, XAxis, Bar, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

import { CardSecao } from "./CardSecao";
import { CategoriasDaFatura } from "./CategoriasDaFatura";
import { ValorAnimado } from "./ValorAnimado";
import { EtiquetaPrevisto } from "./EtiquetaPrevisto";
import { IconeCategoria } from "./IconeCategoria";
import { IconeCartao } from "./IconeCartao";
import { IconeFatura } from "./IconesSecao";
import { MesesDoGrafico } from "./MesesDoGrafico";
import { MonthPicker } from "./MonthPicker";
import type { CartaoResponse } from "../Services/CartaoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { TickEixoMoeda } from "./TickEixoMoeda";
import { useCores } from "../theme/useCores";
import { animacoesLigadas } from "../Utils/animacoes";
import { indiceDoClique } from "../Utils/colunaClicada";
import { dataComDiaDaSemana, motivoDoAdiamento } from "../Utils/diasUteis";
import { SeletorPeriodo, type PeriodoEscolhivel } from "./SeletorPeriodo";
import { rolagemDoMes } from "../Utils/rolagemDoMes";
import { creditoParaAProxima, somarCompras, type CompraDaFatura, type FaturaPorCartao } from "../Utils/fatura";
import { limiteDoCartao } from "../Utils/limiteDoCartao";
import { excluirPagamentoFatura, type PagamentoFaturaResponse } from "../Services/PagamentoFaturaService";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { LimiteDoCartao } from "./LimiteDoCartao";
import { ModalExcluir } from "./ModalExcluir";
import { ModalPagarFatura } from "./ModalPagarFatura";
import toast from "react-hot-toast";
import { formatarValor } from "../Utils/formatarValor";
import { UMA_COLUNA, useTelaPequena } from "../Utils/useTelaPequena";
import { imagemDoCartao } from "../Utils/imagemDoCartao";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { opacidadeDoMes } from "../Utils/opacidadeDoMes";

const LARGURA_MINIMA_MES_FATURA = 28;

interface CardFaturaProps {
  cartoes: CartaoResponse[];
  categorias: CategoriaResponse[];
  faturasPorCartao: FaturaPorCartao[];
  historicoFaturas: Array<{ chave: string; mes: string; total: number }>;
  /** Período do gráfico "Total das faturas por mês". */
  periodoDoGrafico: PeriodoEscolhivel;
  mesFaturaSelecionado: string;
  setMesFaturaSelecionado: (mes: string) => void;
  loadingFaturas: boolean;
  totalFaturaAtual: number;
  quantidadeItensFatura: number;
  /** Hoje, "YYYY-MM-DD". */
  hoje: string;
  onParceladas: () => void;
  onGerenciarCartoes: () => void;
  /** Por que o site abriu neste mês, quando não é o atual. */
  explicacaoDoMes?: string;
  /** Todas as compras nas faturas, de todos os meses, para o limite usado. */
  comprasNasFaturas?: CompraDaFatura[];
  /** Pagamentos de fatura registrados, de todos os cartões. */
  pagamentosFatura?: PagamentoFaturaResponse[];
  /** Depois de registrar ou excluir um pagamento; termina com a tela já atualizada. */
  onPagamentos?: () => Promise<void>;
}

const SEM_COMPRAS: CompraDaFatura[] = [];
const SEM_PAGAMENTOS: PagamentoFaturaResponse[] = [];
const dataCurta = (data: string) => dayjs(data.slice(0, 10)).format("DD/MM/YYYY");

/** Card Fatura do mês: total, gráfico por mês, seus cartões e extrato do cartão escolhido. */
export function CardFatura({
  cartoes,
  categorias,
  faturasPorCartao,
  historicoFaturas,
  periodoDoGrafico,
  mesFaturaSelecionado,
  setMesFaturaSelecionado,
  loadingFaturas,
  totalFaturaAtual,
  quantidadeItensFatura,
  hoje,
  onParceladas,
  onGerenciarCartoes,
  explicacaoDoMes,
  comprasNasFaturas = SEM_COMPRAS,
  pagamentosFatura = SEM_PAGAMENTOS,
  onPagamentos = async () => {},
}: CardFaturaProps) {
  const [pagando, setPagando] = useState(false);
  const [excluindo, setExcluindo] = useState<PagamentoFaturaResponse | null>(null);
  const { oculto } = useValoresVisiveis();
  const { cores } = useCores();
  const [cartaoSelecionadoId, setCartaoSelecionadoId] = useState<number | null>(null);

  const mesFatura = dayjs(`${mesFaturaSelecionado}-01`).locale("pt-br").format("MMMM [de] YYYY");

  const totalPago = somarCompras(faturasPorCartao.flatMap((fatura) => fatura.compras).filter((compra) => compra.paga));

  // Se nenhum cartão foi escolhido, mostra o primeiro por padrão.
  const cartaoAtivoId = cartaoSelecionadoId ?? cartoes[0]?.id ?? null;

  const umaColuna = useTelaPequena(UMA_COLUNA);
  const listaRef = useRef<HTMLDivElement>(null);
  const [destaque, setDestaque] = useState<{ categoriaId: number; cartaoId: number | null; mes: string } | null>(null);

  // O destaque vale só para a fatura em que foi escolhido: trocar de cartão ou de mês o desliga.
  const comprasDoCartao = loadingFaturas ? [] : (faturasPorCartao.find((fatura) => fatura.cartaoId === cartaoAtivoId)?.compras ?? []);
  const comprasAcesas =
    destaque?.cartaoId === cartaoAtivoId && destaque?.mes === mesFaturaSelecionado
      ? comprasDoCartao.filter((compra) => compra.categoriaId === destaque.categoriaId)
      : [];
  const categoriaAcesa = comprasAcesas[0]?.categoriaId ?? null;

  useEffect(() => {
    if (!destaque) return;
    // "nearest" não mexe na tela quando a compra já está à vista. A margem (scroll-my) deixa ver também as compras vizinhas.
    listaRef.current
      ?.querySelector("[data-acesa=true]")
      ?.scrollIntoView({ block: umaColuna ? "center" : "nearest", behavior: animacoesLigadas() ? "smooth" : "auto" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só a escolha da categoria rola a tela, não virar o celular
  }, [destaque]);

  // Um período longo abre com o mês da fatura à vista ou, se ele estiver fora do período, nos meses mais recentes.
  const rolagemRef = useRef<HTMLDivElement>(null);
  const indiceDaFatura = historicoFaturas.findIndex(({ chave }) => chave === mesFaturaSelecionado);
  useEffect(() => {
    const rolagem = rolagemRef.current;
    if (rolagem) rolagem.scrollLeft = rolagemDoMes(indiceDaFatura, historicoFaturas.length, rolagem.scrollWidth, rolagem.clientWidth);
  }, [indiceDaFatura, historicoFaturas.length]);

  function limparDestaque() {
    setDestaque(null);
    // O botão "Limpar" some; sem isto o foco do teclado voltaria ao começo da página.
    listaRef.current?.focus({ preventScroll: true });
  }

  return (
    <CardSecao
      variante="escura"
      className="min-w-0"
      sobretitulo="Cartões de crédito"
      titulo="Fatura do mês"
      icone={<IconeFatura />}
      descricao={<span data-testid="mes-fatura-titulo" className="inline-block first-letter:uppercase">{mesFatura}</span>}
      informacao={explicacaoDoMes}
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
            className="alvo-toque inline-flex items-center justify-center rounded-lg bg-superficie px-3 py-2 text-xs font-bold text-texto shadow-sm transition hover:bg-espuma focus:outline-none focus:ring-4 focus:ring-white/20"
          >
            Ver compras parceladas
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
            <p className="text-xs font-medium text-texto">Total das faturas de {mesFatura}</p>

            <div data-testid="total-fatura" className="whitespace-nowrap tabular-nums text-2xl font-bold tracking-tight text-despesa">
              {loadingFaturas ? "Carregando..." : <ValorAnimado valor={totalFaturaAtual} oculto={oculto} />}
            </div>

            {!loadingFaturas && totalPago > 0 && (
              <p data-testid="total-pago-fatura" className="text-sm font-semibold text-receita">
                {formatarValor(totalPago, { oculto })} em parcelas já pagas
              </p>
            )}
          </div>

          <p className="shrink-0 text-xs text-texto/70 sm:text-right">
            {loadingFaturas
              ? "Buscando faturas..."
              : `${quantidadeItensFatura} ${quantidadeItensFatura === 1 ? "compra" : "compras"}`}
          </p>
        </div>

        {/* Gráfico por mês */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-texto">Total das faturas por mês</h3>
            <SeletorPeriodo rotulo="Período do gráfico de faturas" pequeno {...periodoDoGrafico} />
          </div>
          <div ref={rolagemRef} className="w-full overflow-x-auto">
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
                <Tooltip formatter={(valor) => formatarValor(Number(valor), { oculto })} cursor={false} contentStyle={{ borderRadius: 12, borderColor: cores.borda, backgroundColor: cores.superficie }} itemStyle={{ color: cores.texto }} />
                <Bar dataKey="total" name="Fatura total" fill={cores["barra-despesa"]} radius={[6, 6, 0, 0]} maxBarSize={36}>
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
            rotulo="Escolher mês no gráfico Total das faturas por mês"
            meses={historicoFaturas.map((item) => ({ chave: item.chave }))}
            selecionado={mesFaturaSelecionado}
            onEscolher={setMesFaturaSelecionado}
          />
        </div>

        {/* Seletor de cartões */}
        <div className="border-t border-borda pt-4">
          <div className="mb-2">
            <h3 className="text-sm font-bold text-texto">Seus cartões</h3>
            <p className="text-xs text-texto-suave">Selecione um cartão para ver as compras da fatura.</p>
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
                        : "border-borda bg-superficie hover:border-receita hover:bg-receita/10"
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
                      <p className="wrap-anywhere text-sm font-bold text-texto">
                        {cartao.nome}
                      </p>

                      <p className="text-xs text-texto-suave">{formatarValor(faturaCartao?.total ?? 0, { oculto })}</p>
                    </div>

                    <div
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        selecionado ? "border-receita bg-receita text-texto" : "border-borda"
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

          {!loadingFaturas &&
            (() => {
              const cartao = cartoes.find((item) => item.id === cartaoAtivoId);
              if (!cartao) return null;
              return (
                <div className="mt-3">
                  <LimiteDoCartao cartaoNome={cartao.nome} limite={limiteDoCartao(cartao, comprasNasFaturas, pagamentosFatura, hoje)} onInformar={onGerenciarCartoes} />
                </div>
              );
            })()}
        </div>

        <CategoriasDaFatura
          key={`${cartaoAtivoId}-${mesFaturaSelecionado}`}
          compras={comprasDoCartao}
          categorias={categorias}
          escolhida={categoriaAcesa}
          onEscolher={(categoriaId) =>
            setDestaque(categoriaId === null ? null : { categoriaId, cartaoId: cartaoAtivoId, mes: mesFaturaSelecionado })
          }
        />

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
              const situacao = fatura?.situacao;
              const pagoAteAgora = situacao ? situacao.pagoNoCarne + situacao.pagoRegistrado : 0;

              return (
                <div className="flex-1 rounded-2xl bg-borda/40 px-3 py-5 sm:px-8 sm:py-6">
                  {/* A sombra fica no elemento de fora, porque o recorte do papel a esconderia. */}
                  <div className="mx-auto max-w-xl drop-shadow-lg">
                    <div className="papel-picotado bg-superficie px-4 pb-8 pt-5 text-texto sm:px-7">
                      <div className="text-center">
                        <h3 className="wrap-anywhere text-xl font-bold tracking-tight">{cartao.nome}</h3>
                        <p className="text-sm text-texto-suave">Fatura de {mesFatura}</p>
                        {!loadingFaturas && fatura && situacao?.paga && (
                          <p data-testid="pagamento-fatura" className="mt-1 text-sm font-bold text-receita">
                            {situacao.pagaEm ? `Paga em ${dataCurta(situacao.pagaEm)}` : "Paga"}
                          </p>
                        )}
                        {!loadingFaturas && fatura && !situacao?.paga && (
                          <p data-testid="pagamento-fatura" className="mt-1 text-sm text-texto-suave">
                            {/* Sem pagamento registrado, o app não sabe se a fatura foi paga, por isso só diz que o prazo passou. */}
                            <span className="font-semibold text-texto">{hoje > fatura.pagamento ? "O prazo para pagar foi até" : "Pagar até"} {dataComDiaDaSemana(fatura.pagamento)}</span>
                            {motivo && <span className="block text-xs">{motivo}</span>}
                          </p>
                        )}
                        {!loadingFaturas && situacao && !situacao.paga && pagoAteAgora > 0 && (
                          <p data-testid="situacao-fatura" className="mt-1 text-sm text-texto">
                            <span className="font-semibold text-receita">{formatarValor(pagoAteAgora, { oculto })} pagos</span>
                            {" · "}
                            <span className="font-semibold">faltam {formatarValor(situacao.falta, { oculto })}</span>
                          </p>
                        )}
                      </div>

                      <div className="my-4 border-t-2 border-dashed border-borda" />

                      {loadingFaturas ? (
                        <div className="space-y-4" role="status" aria-label="Atualizando compras">
                          {[...Array(3)].map((_, index) => (
                            <div key={index} className="flex animate-pulse justify-between gap-6">
                              <div className="h-4 w-1/2 rounded bg-borda/50" />
                              <div className="h-4 w-20 rounded bg-borda/50" />
                            </div>
                          ))}
                        </div>
                      ) : fatura && fatura.compras.length > 0 ? (
                        <>
                        {categoriaAcesa !== null && umaColuna && (
                          <div data-testid="resumo-destaque" className="sticky top-20 z-10 mb-2 flex items-center justify-between gap-3 rounded-lg bg-espuma px-3 py-2 text-sm shadow-md shadow-abismo/20">
                            <span className="min-w-0 wrap-break-word">
                              <strong>{categorias.find((item) => item.id === categoriaAcesa)?.descricao ?? "Sem categoria"}</strong>
                              {" · "}
                              <span className="whitespace-nowrap tabular-nums">{formatarValor(somarCompras(comprasAcesas), { oculto })}</span>
                            </span>
                            <button type="button" onClick={limparDestaque} className="alvo-toque min-h-6 shrink-0 font-semibold text-tinta-escura hover:underline">
                              Limpar
                            </button>
                          </div>
                        )}
                        {/* No computador uma fatura longa rola dentro do cupom, e por isso a lista recebe o foco do teclado. */}
                        <div
                          ref={listaRef}
                          role="group"
                          aria-label={`Compras da fatura ${cartao.nome}`}
                          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a lista rola e não tem nada focável dentro
                          tabIndex={0}
                          className="rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-tinta lg:max-h-[38rem] lg:overflow-y-auto lg:pr-1"
                        >
                          {/* O crédito que sai desta fatura aparece embaixo do total, não como linha. */}
                          {fatura.compras.filter((compra) => !(compra.origem === "credito" && compra.valor > 0)).map((compra) => {
                            const credito = compra.origem === "credito";
                            const categoria = credito ? undefined : categorias.find((item) => item.id === compra.categoriaId)?.descricao;
                            const acesa = compra.categoriaId === categoriaAcesa;
                            // As outras compras clareiam pela cor, não por transparência, para continuarem legíveis.
                            const luz = categoriaAcesa === null ? "" : acesa ? "bg-tinta/10 ring-2 ring-inset ring-barra-tinta" : "text-texto-suave";
                            return (
                              <div key={`${compra.origem}-${compra.id}`} data-testid="compra-cupom" data-acesa={acesa} className={`flex scroll-my-40 items-center gap-3 rounded-xl px-2 py-2 transition-colors ${luz}`}>
                                <span {...(categoria && { role: "img", "aria-label": categoria, title: categoria })} className="flex size-9 shrink-0 items-center justify-center rounded-full bg-espuma text-texto">
                                  <IconeCategoria nome={categoria ?? ""} />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className={`flex items-baseline gap-2 text-sm ${categoriaAcesa === null || acesa ? "font-semibold" : ""}`}>
                                    <p className="wrap-anywhere min-w-0">{compra.descricaoCompra}</p>
                                    <span aria-hidden="true" className="min-w-4 flex-1 border-b-2 border-dotted border-borda" />
                                    <p className={`shrink-0 tabular-nums ${compra.valor < 0 ? "text-receita" : ""}`}>{formatarValor(compra.valor, { oculto })}</p>
                                  </div>
                                  <p className="mt-0.5 text-xs text-texto-suave">
                                    {credito
                                      ? `Da fatura de ${dayjs(`${compra.mesDoCredito}-01`).locale("pt-br").format("MMMM [de] YYYY")}`
                                      : `${dayjs(compra.dataCompra).format("DD/MM/YYYY")} · ${compra.origem === "parcela" ? "Parcela" : compra.devolucao ? "Devolução" : "Compra à vista"}`}
                                    {!credito && (compra.paga || situacao?.paga) && <span className="ml-2 rounded bg-receita/10 px-1.5 py-0.5 font-bold text-receita">Paga</span>}
                                    {compra.origem === "avista" && <EtiquetaPrevisto data={compra.dataCompra} hoje={hoje} className="ml-2" />}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        </>
                      ) : (
                        <div className="py-4 text-center">
                          <p className="font-semibold">Nenhuma compra encontrada</p>
                          <p className="mt-1 text-sm text-texto-suave">Não há compras neste cartão na fatura de {mesFatura}.</p>
                        </div>
                      )}

                      <div className="my-4 border-t-2 border-dashed border-borda" />

                      <div data-testid="total-cupom" className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <p className="text-sm font-bold">
                          Total{!loadingFaturas && fatura && ` · ${fatura.quantidade} ${fatura.quantidade === 1 ? "compra" : "compras"}`}
                        </p>
                        <div className="whitespace-nowrap text-xl font-bold tabular-nums tracking-tight sm:text-2xl">
                          <ValorAnimado valor={fatura?.total ?? 0} oculto={oculto} />
                        </div>
                      </div>

                      {!loadingFaturas && fatura && creditoParaAProxima(fatura.compras) > 0 && (
                        <p data-testid="credito-da-fatura" className="mt-3 rounded-lg bg-receita/10 px-3 py-2 text-sm font-semibold text-receita">
                          Crédito de {formatarValor(creditoParaAProxima(fatura.compras), { oculto })} para a próxima fatura
                        </p>
                      )}

                      {!loadingFaturas && fatura && situacao && (
                        <div data-testid="pagamentos-da-fatura" className="mt-4 space-y-3">
                          {!situacao.paga && (
                            <button
                              type="button"
                              onClick={() => setPagando(true)}
                              className="botao-cheio alvo-toque w-full rounded-lg bg-tinta px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-tinta-escura focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta focus-visible:ring-offset-2 focus-visible:ring-offset-superficie"
                            >
                              Paguei a fatura
                            </button>
                          )}
                          {situacao.pagamentos.length > 0 && (
                            <div>
                              <h4 className="text-sm font-bold">Pagamentos registrados</h4>
                              <ul className="mt-1 divide-y divide-borda">
                                {situacao.pagamentos.map((pagamento) => (
                                  <li key={pagamento.id} className="flex items-center justify-between gap-3 py-1.5 text-sm">
                                    <span className="tabular-nums">
                                      {dataCurta(pagamento.data)} · <strong>{formatarValor(pagamento.valor, { oculto })}</strong>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setExcluindo(pagamento)}
                                      aria-label={`Excluir o pagamento de ${dataCurta(pagamento.data)}`}
                                      className="alvo-toque shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-despesa hover:bg-despesa/10"
                                    >
                                      Excluir
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {situacao.sobra > 0 && (
                            <p className="text-xs text-texto-suave">
                              Os pagamentos passam {formatarValor(situacao.sobra, { oculto })} do total desta fatura. A sobra não vai para o mês seguinte.
                            </p>
                          )}
                          {pagando && (
                            <ModalPagarFatura
                              cartaoId={cartao.id}
                              cartaoNome={cartao.nome}
                              mes={mesFaturaSelecionado}
                              mesPorExtenso={mesFatura}
                              falta={situacao.falta}
                              hoje={hoje}
                              onFechar={() => setPagando(false)}
                              onRegistrou={onPagamentos}
                            />
                          )}
                          {excluindo && (
                            <ModalExcluir
                              titulo={`Excluir o pagamento de ${dataCurta(excluindo.data)}?`}
                              onFechar={() => setExcluindo(null)}
                              onConfirmar={async () => {
                                try {
                                  await excluirPagamentoFatura(excluindo.id);
                                  await onPagamentos();
                                  toast.success("Pagamento excluído.");
                                } catch (error) {
                                  console.error(error);
                                  toast.error(mensagemErroApi(error, "Não foi possível excluir o pagamento. Tente de novo."));
                                }
                              }}
                            >
                              O valor de {formatarValor(excluindo.valor)} volta a faltar nesta fatura e a ocupar o limite do cartão.
                            </ModalExcluir>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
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
