import { useState } from "react";

import { ICONES } from "./iconesAcao";
import { IconeCartao } from "./IconeCartao";
import type { CartaoResponse } from "../Services/CartaoService";
import type { CompraParceladaResponse, ParcelaResponse } from "../Types/CompraParceladaResponse";
import { proximoDiaUtil } from "../Utils/diasUteis";
import { formatarValor } from "../Utils/formatarValor";
import { imagemDoCartao } from "../Utils/imagemDoCartao";
import { pagaComAFatura, parcelaPaga, valorEmAberto } from "../Utils/parcelas";
import { useTelaPequena } from "../Utils/useTelaPequena";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

interface ComprasParceladasProps {
  /** Compras da página atual. */
  compras: CompraParceladaResponse[];
  /** Total de compras listadas, somando todas as páginas. */
  quantidade: number;
  /** Quanto falta pagar em todas as compras listadas. */
  totalEmAberto: number;
  cartoes: CartaoResponse[];
  parcelasProcessando: number[];
  excluindoId: number | null;
  edicaoBloqueada: boolean;
  onAlternarPagamento: (parcelaId: number, paga: boolean) => void;
  onEditar: (compra: CompraParceladaResponse) => void;
  onExcluir: (compra: CompraParceladaResponse) => void;
  /** Chaves "cartão-mês" das faturas todas pagas: as parcelas delas aparecem pagas com a fatura. */
  faturasPagas?: ReadonlySet<string>;
}

const NENHUMA: ReadonlySet<string> = new Set();

const CLASSE_ICONE =
  "inline-flex h-10 w-10 items-center justify-center rounded-lg transition focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-40";

const COR_ICONE = {
  capa: "text-white hover:bg-white/15 focus-visible:ring-white",
  celular: "text-texto-suave hover:bg-espuma focus-visible:ring-tinta",
} as const;

const FOLHAS = {
  paga: {
    folha: "border-receita/25 border-t-receita/50 bg-receita/8",
    numero: "text-receita",
    texto: "text-texto-suave",
    botao: "-rotate-12 rounded-md border-2 border-receita px-2 py-0.5 text-receita hover:bg-receita/10",
  },
  proxima: {
    folha: "border-tinta border-t-superficie bg-tinta",
    numero: "text-white",
    texto: "text-white",
    botao: "rounded-lg bg-superficie px-3.5 py-1.5 text-tinta-escura hover:bg-espuma",
  },
  aberta: {
    folha: "border-borda border-t-texto-suave/40 bg-aviso-fundo/20",
    numero: "text-texto",
    texto: "text-texto-suave",
    botao: "rounded-lg border border-borda bg-superficie px-3 py-1 text-tinta-escura hover:border-tinta",
  },
} as const;

function formatarData(dataISO: string) {
  const [ano, mes, dia] = dataISO.split("T")[0].split("-");
  return `${dia}/${mes}/${ano}`;
}

function emOrdem(compra: CompraParceladaResponse): ParcelaResponse[] {
  return [...compra.parcelas].sort((a, b) => a.numero - b.numero);
}

/** Compras parceladas da aba Transações: a lista de compras e o carnê da escolhida, com uma folha por parcela. */
export function ComprasParceladas({
  compras,
  quantidade,
  totalEmAberto,
  cartoes,
  parcelasProcessando,
  excluindoId,
  edicaoBloqueada,
  onAlternarPagamento,
  onEditar,
  onExcluir,
  faturasPagas = NENHUMA,
}: ComprasParceladasProps) {
  const { oculto } = useValoresVisiveis();
  // Sem espaço para as duas colunas, o carnê abre embaixo da compra. Ele existe uma vez só na página.
  const empilhado = useTelaPequena("(max-width: 1023px)");
  const [escolhidaId, setEscolhidaId] = useState<number | null>(null);
  const [fechado, setFechado] = useState(false);

  // Se a escolhida saiu da página (filtro, exclusão ou paginação), vale a primeira.
  const escolhida = compras.find((compra) => compra.id === escolhidaId) ?? compras[0];
  if (!escolhida) return null;

  const moeda = (valor: number) => formatarValor(valor, { oculto });

  function escolher(id: number) {
    setFechado(empilhado && id === escolhida.id && !fechado);
    setEscolhidaId(id);
  }

  const cartaoDa = (compra: CompraParceladaResponse) => cartoes.find((cartao) => cartao.id === compra.cartaoId);

  function carne() {
    const parcelas = emOrdem(escolhida);
    const paga = (parcela: ParcelaResponse) => parcelaPaga(parcela, escolhida, faturasPagas);
    const pagas = parcelas.filter(paga).length;
    const proximaId = parcelas.find((parcela) => !paga(parcela))?.id;
    const cartao = cartaoDa(escolhida);
    const imagem = imagemDoCartao(cartao?.imagem);

    const acoes = (
      <div className="flex shrink-0">
        <button
          type="button"
          aria-label="Editar compra"
          title="Editar compra"
          disabled={edicaoBloqueada}
          onClick={() => onEditar(escolhida)}
          className={`${CLASSE_ICONE} ${COR_ICONE[empilhado ? "celular" : "capa"]}`}
        >
          {ICONES.editar}
        </button>
        <button
          type="button"
          aria-label="Excluir compra"
          title="Excluir compra"
          disabled={excluindoId === escolhida.id}
          onClick={() => onExcluir(escolhida)}
          className={`${CLASSE_ICONE} ${COR_ICONE[empilhado ? "celular" : "capa"]}`}
        >
          {ICONES.excluir}
        </button>
      </div>
    );

    return (
      <section aria-label={`Carnê de ${escolhida.descricao}`} className="min-w-0 px-2 pb-2 sm:px-3.5 sm:pb-3.5 lg:p-5">
        {/* No celular o botão da compra, logo acima, já diz o nome, o cartão, o que falta e o progresso. */}
        {empilhado ? (
          <div className="flex items-center justify-between gap-3 pl-1.5">
            <p className="text-sm text-texto-suave">
              Comprado em {formatarData(escolhida.dataCompra)} por <span className="whitespace-nowrap">{moeda(escolhida.valorTotal)}</span>
            </p>
            {acoes}
          </div>
        ) : (
          <div className="rounded-xl bg-oceano p-4 text-white sm:px-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {imagem ? <img src={imagem} alt="" className="h-9 w-14 shrink-0 rounded-md object-contain" /> : <IconeCartao />}
                <div className="min-w-0">
                  <h4 className="text-lg font-semibold wrap-break-word">{escolhida.descricao}</h4>
                  <p className="text-sm text-white/80">
                    Comprado em {formatarData(escolhida.dataCompra)} no {cartao?.nome ?? "cartão"}
                  </p>
                </div>
              </div>

              {acoes}
            </div>

            <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
              {[
                ["falta pagar", moeda(valorEmAberto(escolhida, faturasPagas))],
                ["valor total", moeda(escolhida.valorTotal)],
                ["pagas", `${pagas} de ${parcelas.length}`],
              ].map(([rotulo, valor]) => (
                <div key={rotulo} className="flex flex-col-reverse">
                  <dt className="text-sm text-white/80">{rotulo}</dt>
                  <dd className="whitespace-nowrap text-lg font-semibold tabular-nums">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <ol className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(7.25rem,1fr))] sm:gap-3 lg:mt-3">
          {parcelas.map((parcela) => {
            const comAFatura = pagaComAFatura(parcela, escolhida, faturasPagas);
            const estado = paga(parcela) ? "paga" : parcela.id === proximaId ? "proxima" : "aberta";
            const classes = FOLHAS[estado];
            const vencimento = parcela.dataVencimento.slice(0, 10);
            const pagamento = proximoDiaUtil(vencimento);
            const nome = `${parcela.paga ? "Desfazer o pagamento da" : "Pagar"} parcela ${parcela.numero} de ${parcelas.length}`;

            return (
              <li
                key={parcela.id}
                data-estado={estado}
                className={`flex h-40 flex-col items-center justify-between rounded-b-xl border border-t-3 [border-top-style:dashed] px-0.5 py-2.5 text-center ${classes.folha}`}
              >
                <span className={`text-lg font-bold ${classes.numero}`}>{parcela.numero}</span>
                {/* Um botão só para pagar e reabrir: o foco do teclado continua na folha depois do clique. */}
                {comAFatura ? (
                  <span className="text-[13px] font-bold leading-4 text-receita">
                    Paga com
                    <br />a fatura
                  </span>
                ) : (
                <button
                  type="button"
                  aria-label={nome}
                  title={nome}
                  disabled={parcelasProcessando.includes(parcela.id)}
                  onClick={() => onAlternarPagamento(parcela.id, parcela.paga)}
                  className={`alvo-toque text-[13px] font-bold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/40 disabled:cursor-wait disabled:opacity-60 ${classes.botao}`}
                >
                  {parcelasProcessando.includes(parcela.id) ? "Salvando" : parcela.paga ? "Pago" : "Pagar"}
                </button>
                )}
                <span className={`text-[11px] leading-5 tabular-nums sm:text-xs ${classes.texto}`}>
                  <span className="block">{formatarData(pagamento)}</span>
                  {pagamento !== vencimento && <span className="block text-[11px] leading-4">vence {formatarData(vencimento).slice(0, 5)}</span>}
                  <span className="block whitespace-nowrap font-semibold">{moeda(parcela.valor)}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    );
  }

  return (
    <div className="mb-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-lg font-semibold text-texto">Compras parceladas</h3>
        <p data-testid="resumo-parceladas" className="text-sm text-texto-suave">
          {quantidade} {quantidade === 1 ? "compra" : "compras"}, falta pagar {moeda(totalEmAberto)}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-borda bg-superficie lg:grid lg:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)]">
        <ul className="space-y-1.5 bg-espuma p-2 sm:p-3">
          {compras.map((compra) => {
            const atual = compra.id === escolhida.id;
            const aberta = atual && !(empilhado && fechado);
            const parcelas = emOrdem(compra);
            const paga = (parcela: ParcelaResponse) => parcelaPaga(parcela, compra, faturasPagas);
            const pagas = parcelas.filter(paga).length;
            const emAberto = valorEmAberto(compra, faturasPagas);
            const proximaId = parcelas.find((parcela) => !paga(parcela))?.id;

            return (
              <li key={compra.id} className={`rounded-xl ${aberta ? "bg-superficie shadow-sm" : ""}`}>
                <button
                  type="button"
                  aria-expanded={empilhado ? aberta : undefined}
                  aria-pressed={empilhado ? undefined : atual}
                  onClick={() => escolher(compra.id)}
                  className={`w-full rounded-xl p-3.5 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30 ${aberta ? "" : "hover:bg-superficie/70"}`}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span
                      className={`min-w-0 font-semibold text-texto ${empilhado && aberta ? "wrap-break-word" : "truncate"}`}
                      title={`Compra: ${compra.descricao}`}
                    >
                      {compra.descricao}
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-texto">
                      {pagas === parcelas.length ? "Toda paga" : moeda(emAberto)}
                    </span>
                  </span>
                  <span className="mt-0.5 flex items-baseline justify-between gap-3 text-sm text-texto-suave">
                    <span className="min-w-0 truncate">{cartaoDa(compra)?.nome ?? "Cartão"}</span>
                    <span className="shrink-0">
                      {pagas} de {parcelas.length} pagas
                    </span>
                  </span>
                  <span aria-hidden="true" className={`mt-2.5 flex h-1.5 ${parcelas.length > 24 ? "gap-px" : "gap-1"}`}>
                    {parcelas.map((parcela) => (
                      <span
                        key={parcela.id}
                        className={`min-w-0 flex-1 rounded-full ${paga(parcela) ? "bg-barra-receita" : parcela.id === proximaId ? "bg-barra-tinta" : "bg-borda"}`}
                      />
                    ))}
                  </span>
                </button>
                {empilhado && aberta && carne()}
              </li>
            );
          })}
        </ul>

        {!empilhado && carne()}
      </div>
    </div>
  );
}
