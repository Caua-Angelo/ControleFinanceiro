import { useMemo, useState, type ReactNode } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import type { CartaoResponse } from "../Services/CartaoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { analisar, type CategoriaNaAnalise, type MesesDaAnalise } from "../Utils/analise";
import { formatarPercentual, formatarValor } from "../Utils/formatarValor";
import { imagemDoCartao } from "../Utils/imagemDoCartao";
import type { TransacaoComCartao } from "../Utils/mesesLancamento";
import { valorSemCentavos } from "../Utils/resumo";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { CurvasDaAnalise } from "./CurvasDaAnalise";
import { Entrada } from "./Entrada";
import { IconeCartao } from "./IconeCartao";
import { IconeCategoria } from "./IconeCategoria";
import { ModalGastosCategoria } from "./ModalGastosCategoria";
import { Rosca } from "./Rosca";
import { lerProventos, ProventosPorMes } from "./ProventosPorMes";
import { ValorAnimado } from "./ValorAnimado";

const FATIAS = 6;
const ATIVOS = 3;
const MUDANCAS = 4;
const REPETIDOS = 6;

/** Cores das categorias de gasto, da maior para a menor. A última é a de "Outras". */
const CORES_DOS_GASTOS = [
  { fatia: "stroke-barra-tinta", circulo: "bg-barra-tinta" },
  { fatia: "stroke-fatia-verde", circulo: "bg-fatia-verde" },
  { fatia: "stroke-fatia-laranja", circulo: "bg-fatia-laranja" },
  { fatia: "stroke-fatia-rosa", circulo: "bg-fatia-rosa" },
  { fatia: "stroke-fatia-azul", circulo: "bg-fatia-azul" },
  { fatia: "stroke-fatia-cinza", circulo: "bg-fatia-cinza" },
];
/** Uma cor para cada uma das 6 categorias de investimento. */
const CORES_DOS_INVESTIMENTOS = [
  { fatia: "stroke-barra-investimento", ponto: "bg-barra-investimento" },
  { fatia: "stroke-fatia-azul-clara", ponto: "bg-fatia-azul-clara" },
  { fatia: "stroke-fatia-laranja", ponto: "bg-fatia-laranja" },
  { fatia: "stroke-fatia-verde", ponto: "bg-fatia-verde" },
  { fatia: "stroke-fatia-rosa", ponto: "bg-fatia-rosa" },
  { fatia: "stroke-fatia-cinza", ponto: "bg-fatia-cinza" },
];

const nomeDoMes = (chave: string, formato: string) => dayjs(`${chave}-01`).locale("pt-br").format(formato);

const textoDoPercentual = (percentual: number, oculto: boolean) => (percentual < 1 && !oculto ? "<1%" : formatarPercentual(percentual, { oculto }));

function Card({ titulo, legenda, children }: { titulo: string; legenda?: string; children: ReactNode }) {
  return (
    <Entrada>
      <section className="h-full rounded-2xl border border-borda bg-superficie p-5 shadow-lg shadow-abismo/25 sm:p-6">
        <h2 className="titulo-degrade text-lg font-bold">{titulo}</h2>
        {legenda && <p className="text-sm text-texto-suave">{legenda}</p>}
        {children}
      </section>
    </Entrada>
  );
}

const Vazio = ({ children }: { children: ReactNode }) => <p className="pt-3 text-sm text-texto-suave">{children}</p>;

/** Imagem do cartão, no formato de um cartão de verdade. */
function FormaDePagar({ cartao, semCartao }: { cartao: CartaoResponse | undefined; semCartao: boolean }) {
  const formato = "aspect-7/4 w-full rounded-xl shadow-md";
  const imagem = imagemDoCartao(cartao?.imagem);
  if (imagem) return <img src={imagem} alt="" className={`object-cover ${formato}`} />;
  if (!semCartao) return <IconeCartao className={formato} />;
  return (
    <span data-testid="desenho-dinheiro" className={`flex items-center justify-center bg-linear-to-br from-receita to-receita-escura text-white ${formato}`}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" className="w-9">
        <rect x="2.5" y="6" width="19" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.6" />
        <path d="M6 9.5v5M18 9.5v5" />
      </svg>
    </span>
  );
}

const Seta = ({ sobe }: { sobe: boolean }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.4}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`size-6 ${sobe ? "text-despesa" : "rotate-180 text-receita"}`}
  >
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);

interface AnaliseGastosProps {
  transacoes: TransacaoComCartao[];
  compras: CompraParceladaResponse[];
  cartoes: CartaoResponse[];
  meses: MesesDaAnalise;
  /** Falso quando alguma consulta falhou: uma média de dados incompletos sairia errada. */
  dadosCompletos: boolean;
  categorias: CategoriaResponse[];
  estadoDasCategorias: "carregando" | "pronto" | "falhou";
}

/** Aba "Análise" do Resumo: médias e hábitos dos últimos meses fechados. */
export function AnaliseGastos({ transacoes, compras, cartoes, meses, dadosCompletos, categorias, estadoDasCategorias }: AnaliseGastosProps) {
  const { oculto } = useValoresVisiveis();
  const [mostrarOutras, setMostrarOutras] = useState(false);
  const [noProvento, setNoProvento] = useState(true);
  const [aberta, setAberta] = useState<number | null>(null);
  const analise = useMemo(() => analisar(transacoes, compras, cartoes, meses, dayjs()), [transacoes, compras, cartoes, meses]);

  if (!dadosCompletos || !analise) {
    return (
      <Card titulo="Análise">
        <Vazio>
          {dadosCompletos
            ? "A análise aparece depois do seu primeiro mês completo com lançamentos."
            : "Não foi possível carregar todos os lançamentos. Atualize a página para ver a análise."}
        </Vazio>
      </Card>
    );
  }

  const { medias } = analise;
  const v = new URLSearchParams(location.search).get("v");
  const proventos = lerProventos(transacoes, meses);
  const troca = (a: string, b: string, escuro: boolean) => (
    <div className={`inline-flex rounded-xl border p-1 text-sm font-semibold ${escuro ? "border-white/30" : "border-borda"}`}>
      {[a, b].map((t, i) => (
        <button key={t} type="button" aria-pressed={noProvento === (i === 1)} onClick={() => setNoProvento(i === 1)} className={`rounded-lg px-3 py-1.5 ${noProvento === (i === 1) ? "bg-tinta text-white" : escuro ? "text-white" : "text-texto-suave"}`}>{t}</button>
      ))}
    </div>
  );
  const dinheiro = (valor: number) => valorSemCentavos(valor, { oculto });
  const nomeDa = (id: number) => categorias.find((c) => c.id === id)?.descricao ?? (estadoDasCategorias === "carregando" ? "Carregando..." : "Sem categoria");

  const quantidade = analise.meses.length;
  const primeiro = analise.meses[0].chave;
  const ultimo = analise.meses[quantidade - 1].chave;
  const intervalo = quantidade === 1 ? nomeDoMes(ultimo, "MMM/YY") : `${nomeDoMes(primeiro, "MMM/YY")} a ${nomeDoMes(ultimo, "MMM/YY")}`;
  const noPeriodo = quantidade === 1 ? `em ${nomeDoMes(ultimo, "MMMM")}` : `nos últimos ${quantidade} meses`;

  // "Outras" só quando junta pelo menos duas: sozinha, a categoria aparece com o nome dela.
  const juntar = analise.categorias.length > FATIAS;
  const maiores = juntar ? analise.categorias.slice(0, FATIAS - 1) : analise.categorias;
  const outras = juntar ? analise.categorias.slice(FATIAS - 1) : [];
  const somaDasOutras = (campo: "total" | "media" | "percentual") => outras.reduce((soma, c) => soma + c[campo], 0);
  const gastosDaRosca = [
    ...maiores.map((c) => ({ nome: nomeDa(c.categoriaId), total: c.total, percentual: c.percentual })),
    ...(juntar ? [{ nome: "Outras", total: somaDasOutras("total"), percentual: somaDasOutras("percentual") }] : []),
  ];
  const categoriaAberta = analise.categorias.find((c) => c.categoriaId === aberta);
  const totalInvestido = analise.investimentosPorCategoria.reduce((soma, grupo) => soma + grupo.total, 0);

  const linhaDeGasto = (nome: string, media: number, circulo: string) => (
    <>
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-full text-superficie ${circulo}`}>
        <IconeCategoria nome={nome} />
      </span>
      <span className="min-w-0 flex-1 text-texto wrap-break-word">{nome}</span>
      <strong className="shrink-0 tabular-nums text-texto">{dinheiro(media)}</strong>
    </>
  );
  const classeDaLinha =
    "-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 py-1.5 text-left transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30";
  const botaoDaCategoria = (c: CategoriaNaAnalise, circulo: string) => (
    <li key={c.categoriaId}>
      <button type="button" aria-haspopup="dialog" onClick={() => setAberta(c.categoriaId)} className={classeDaLinha}>
        {linhaDeGasto(nomeDa(c.categoriaId), c.media, circulo)}
      </button>
    </li>
  );

  const resumoProventos = (
    <p className="mb-4 text-texto">
      <strong className="text-3xl tabular-nums">{formatarValor(proventos.aReceber, { oculto })}</strong>
      <span className="ml-2 text-sm text-texto-suave">a receber até {dayjs(proventos.futuros.at(-1)?.data).locale("pt-br").format("MMM/YY")}</span>
    </p>
  );
  const corpoInveste = (<>{analise.ativos.length === 0 ? (
            <Vazio>Nenhum investimento no período.</Vazio>
          ) : (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-9 gap-y-6">
              <Rosca fatias={analise.investimentosPorCategoria.map((grupo, i) => ({ valor: grupo.total, cor: CORES_DOS_INVESTIMENTOS[i % CORES_DOS_INVESTIMENTOS.length].fatia }))} oculto={oculto} className="size-48">
                {(apontada) => {
                  const grupo = apontada === null ? null : analise.investimentosPorCategoria[apontada];
                  return (
                    <>
                      <strong className="text-2xl tabular-nums text-texto">{grupo ? textoDoPercentual(grupo.percentual, oculto) : dinheiro(totalInvestido)}</strong>
                      <span className="max-w-28 text-sm text-texto-suave">{grupo ? `é ${grupo.nome}` : quantidade === 1 ? noPeriodo : `em ${quantidade} meses`}</span>
                    </>
                  );
                }}
              </Rosca>
              <div className="min-w-52 flex-1">
                <ul className="space-y-4">
                  {analise.investimentosPorCategoria.map((grupo, i) => (
                    <li key={grupo.nome} className="flex items-center gap-3">
                      <span aria-hidden="true" className={`size-3.5 shrink-0 rounded-full ${CORES_DOS_INVESTIMENTOS[i % CORES_DOS_INVESTIMENTOS.length].ponto}`} />
                      <span className="min-w-0 flex-1 text-texto wrap-break-word">{grupo.nome}</span>
                      <strong className="tabular-nums text-texto">{textoDoPercentual(grupo.percentual, oculto)}</strong>
                    </li>
                  ))}
                </ul>
                <ul aria-label="Onde você mais colocou dinheiro" className="mt-5 flex flex-wrap gap-2">
                  {analise.ativos.slice(0, ATIVOS).map((ativo) => (
                    <li key={ativo.nome} className="rounded-full bg-espuma px-3 py-1 text-sm text-texto">
                      {ativo.nome} <strong className="ml-1 tabular-nums">{dinheiro(ativo.total)}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}</>);
  const repetem = (<Card titulo="Gastos que se repetem" legenda="Média de cada um nos meses em que aparece">
        {analise.repetidos.length === 0 && <Vazio>Nenhum gasto se repetiu o bastante.</Vazio>}
        <ul className="mt-4 flex flex-wrap gap-2.5">
          {analise.repetidos.slice(0, REPETIDOS).map((repetido) => (
            <li key={repetido.descricao} className="max-w-full rounded-3xl border border-borda px-4 py-2 text-texto wrap-break-word">
              {repetido.descricao} <strong className="ml-1.5 whitespace-nowrap tabular-nums">{dinheiro(repetido.media)}</strong>
            </li>
          ))}
        </ul>
      </Card>);

  return (
    <div className="space-y-4">
      <Entrada>
        <section className="grid items-center gap-8 rounded-2xl bg-abismo p-5 text-white shadow-lg shadow-abismo/25 sm:p-8 lg:grid-cols-[19rem_minmax(0,1fr)]">
          <div>
            <h2 className="titulo-degrade degrade-claro text-base">{v === "C" && noProvento ? "Você ainda vai receber" : "Você gasta em média por mês"}</h2>
            <div className="text-5xl font-bold tabular-nums tracking-tight text-white sm:text-6xl">
              <ValorAnimado valor={v === "C" && noProvento ? proventos.aReceber : medias.despesas} oculto={oculto} semCentavos />
            </div>
            <p className="mt-1 text-sm text-white">{v === "C" && noProvento ? `em proventos até ${dayjs(proventos.futuros.at(-1)?.data).locale("pt-br").format("MMM/YY")}` : noPeriodo}</p>
            <dl className="mt-7 grid grid-cols-3 gap-4">
              {(v === "C" && noProvento ? [{ rotulo: "Já recebeu", valor: proventos.recebido }, { rotulo: "Em janeiro", valor: proventos.meses.find((m) => m.chave === dayjs().add(1, "month").format("YYYY-MM"))?.previsto ?? 0 }] : [
                { rotulo: "Ganha", valor: medias.receitas },
                { rotulo: "Investe", valor: medias.investimentos },
                { rotulo: medias.saldo < 0 ? "Falta" : "Sobra", valor: Math.abs(medias.saldo) },
              ]).map(({ rotulo, valor }) => (
                <div key={rotulo}>
                  <dt className="text-sm text-white">{rotulo}</dt>
                  <dd className="whitespace-nowrap text-lg font-semibold tabular-nums text-white">
                    <ValorAnimado valor={valor} oculto={oculto} semCentavos />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          {v === "C" ? (
            <div className="min-w-0 space-y-4">
              {troca("Gastos e investimentos", "Proventos", true)}
              {noProvento ? <ProventosPorMes dados={proventos} oculto={oculto} escuro altura={180} /> : <CurvasDaAnalise meses={analise.meses} oculto={oculto} />}
            </div>
          ) : (
            <CurvasDaAnalise meses={analise.meses} oculto={oculto} />
          )}
        </section>
      </Entrada>

      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Card titulo="No que você gasta" legenda={`Média por mês ${noPeriodo}`}>
          {maiores.length === 0 ? (
            <Vazio>Nenhum gasto no período.</Vazio>
          ) : (
            <div className="mt-5 flex flex-col items-center gap-7 sm:flex-row sm:items-start sm:gap-10">
              <Rosca fatias={gastosDaRosca.map(({ total }, i) => ({ valor: total, cor: CORES_DOS_GASTOS[i].fatia }))} oculto={oculto} className="size-60 xl:size-72">
                {(apontada) => {
                  const { nome, percentual } = gastosDaRosca[apontada ?? 0];
                  return (
                    <>
                      <IconeCategoria nome={nome} className="size-7 text-texto-suave" />
                      <strong className="text-4xl tabular-nums text-texto">{textoDoPercentual(percentual, oculto)}</strong>
                      <span className="max-w-32 text-sm text-texto-suave">é {nome}</span>
                    </>
                  );
                }}
              </Rosca>
              <ul className="w-full min-w-0 flex-1">
                {maiores.map((c, i) => botaoDaCategoria(c, CORES_DOS_GASTOS[i].circulo))}
                {juntar && (
                  <li>
                    <button type="button" aria-expanded={mostrarOutras} onClick={() => setMostrarOutras((atual) => !atual)} className={classeDaLinha}>
                      {linhaDeGasto("Outras", somaDasOutras("media"), CORES_DOS_GASTOS[FATIAS - 1].circulo)}
                    </button>
                    {mostrarOutras && <ul className="ml-5 border-l-2 border-borda pl-4">{outras.map((c) => botaoDaCategoria(c, CORES_DOS_GASTOS[FATIAS - 1].circulo))}</ul>}
                  </li>
                )}
              </ul>
            </div>
          )}
        </Card>

        <Card titulo="Como você paga">
          {analise.formasDePagar.length === 0 && <Vazio>Nenhum gasto no período.</Vazio>}
          <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">
            {analise.formasDePagar.map((forma) => {
              const cartao = cartoes.find((c) => c.nome.trim() === forma.nome);
              return (
                <li key={forma.nome} className="min-w-0">
                  <FormaDePagar cartao={cartao} semCartao={!cartao} />
                  <p className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="min-w-0 text-sm text-texto-suave wrap-break-word">{forma.nome}</span>
                    <strong className="text-xl tabular-nums text-texto">{textoDoPercentual(forma.percentual, oculto)}</strong>
                  </p>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {v === "A" && (
        <Card titulo="Seus investimentos">
          <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-10">
            <div>
              <h3 className="font-semibold text-texto">No que você investe</h3>
              {corpoInveste}
            </div>
            <div className="border-t border-borda pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <h3 className="mb-1 font-semibold text-texto">O que eles te pagam</h3>
              {resumoProventos}
              <ProventosPorMes dados={proventos} oculto={oculto} />
            </div>
          </div>
        </Card>
      )}

      <div className="grid items-stretch gap-4 lg:grid-cols-2">
        {v !== "A" && (
          <Card titulo="No que você investe">
            {v === "B" && <div className="mt-3">{troca("Onde está", "Proventos", false)}</div>}
            {v === "B" && noProvento ? (
              <div className="mt-4">{resumoProventos}<ProventosPorMes dados={proventos} oculto={oculto} altura={125} /></div>
            ) : corpoInveste}
          </Card>
        )}
        <Card titulo={`O que mudou em ${nomeDoMes(ultimo, "MMMM")}`} legenda="Comparado com a sua média dos meses antes">
          {analise.mudancas.length === 0 && <Vazio>Nada mudou ou ainda não há outro mês para comparar.</Vazio>}
          <ul className="mt-5 grid grid-cols-2 gap-3">
            {analise.mudancas.slice(0, MUDANCAS).map((mudanca) => {
              const sobe = mudanca.diferenca > 0;
              const nome = nomeDa(mudanca.categoriaId);
              return (
                <li key={mudanca.categoriaId} className="min-w-0 rounded-xl bg-espuma p-3.5">
                  <span className="flex items-center justify-between text-texto">
                    <IconeCategoria nome={nome} />
                    <Seta sobe={sobe} />
                  </span>
                  <strong className="mt-2 block text-xl tabular-nums text-texto">{dinheiro(Math.abs(mudanca.diferenca))}</strong>
                  <span className="block text-sm text-texto wrap-break-word">
                    {sobe ? "a mais em" : "a menos em"} {nome}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
        {v === "A" && repetem}
      </div>

      {v !== "A" && repetem}

      {categoriaAberta && (
        <ModalGastosCategoria
          categoria={nomeDa(categoriaAberta.categoriaId)}
          periodo={intervalo}
          total={categoriaAberta.total}
          percentual={textoDoPercentual(categoriaAberta.percentual, oculto)}
          gastos={analise.despesas.filter((d) => d.categoriaId === categoriaAberta.categoriaId)}
          onFechar={() => setAberta(null)}
        />
      )}
    </div>
  );
}
