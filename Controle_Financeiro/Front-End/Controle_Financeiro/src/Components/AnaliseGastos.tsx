import { useMemo, useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import type { CartaoResponse } from "../Services/CartaoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { analisar, primeiroMesDaConta, type CategoriaNaAnalise } from "../Utils/analise";
import { formatarParte } from "../Utils/formatarValor";
import { imagemDoCartao } from "../Utils/imagemDoCartao";
import type { TransacaoComCartao } from "../Utils/mesesLancamento";
import { nomeDoPeriodo, noPeriodo, type PeriodoEvolucao } from "../Utils/periodoEvolucao";
import { valorSemCentavos } from "../Utils/resumo";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { CardDaAnalise as Card, Vazio } from "./CardDaAnalise";
import { CurvasDaAnalise } from "./CurvasDaAnalise";
import { Entrada } from "./Entrada";
import { IconeCartao } from "./IconeCartao";
import { IconeCategoria } from "./IconeCategoria";
import { ModalGastosCategoria } from "./ModalGastosCategoria";
import { Rosca } from "./Rosca";
import { ValorAnimado } from "./ValorAnimado";
import { Informacao } from "./Informacao";

const FATIAS = 6;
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
const nomeDoMes = (chave: string, formato: string) => dayjs(`${chave}-01`).locale("pt-br").format(formato);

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
  periodo: PeriodoEvolucao;
  /** Falso quando alguma consulta falhou: uma média de dados incompletos sairia errada. */
  dadosCompletos: boolean;
  categorias: CategoriaResponse[];
  estadoDasCategorias: "carregando" | "pronto" | "falhou";
}

/** Aba "Análise" do Resumo: médias e hábitos dos meses do período. */
export function AnaliseGastos({ transacoes, compras, cartoes, periodo, dadosCompletos, categorias, estadoDasCategorias }: AnaliseGastosProps) {
  const { oculto } = useValoresVisiveis();
  const [mostrarOutras, setMostrarOutras] = useState(false);
  const [aberta, setAberta] = useState<number | null>(null);
  const analise = useMemo(() => analisar(transacoes, compras, cartoes, periodo, dayjs()), [transacoes, compras, cartoes, periodo]);

  const mesAtual = dayjs().format("YYYY-MM");

  if (!dadosCompletos || !analise) {
    const primeiroMes = primeiroMesDaConta(transacoes, compras, cartoes);
    const semLancamento =
      primeiroMes !== null && primeiroMes < mesAtual
        ? "Não há transações neste período. Escolha outro para ver a análise."
        : "A análise aparece quando terminar o primeiro mês com transações.";
    return (
      <Card titulo="Análise">
        <Vazio>
          {dadosCompletos
            ? semLancamento
            : "Não foi possível carregar todas as transações. Atualize a página para ver a análise."}
        </Vazio>
      </Card>
    );
  }

  const { medias } = analise;
  const dinheiro = (valor: number) => valorSemCentavos(valor, { oculto });
  const nomeDa = (id: number) => categorias.find((c) => c.id === id)?.descricao ?? (estadoDasCategorias === "carregando" ? "Carregando..." : "Sem categoria");

  const quantidade = analise.meses.length;
  const primeiro = analise.meses[0].chave;
  const ultimo = analise.meses[quantidade - 1].chave;
  const analisado = { de: primeiro, ate: ultimo };
  const terminaNoMesPassado = ultimo === dayjs().startOf("month").subtract(1, "month").format("YYYY-MM");
  const quandoRecente = quantidade === 1 ? `em ${nomeDoMes(ultimo, "MMMM")}` : `nos últimos ${quantidade} meses completos`;
  const quando = terminaNoMesPassado ? quandoRecente : noPeriodo(analisado);

  const outrasMedias = [
    { rotulo: "Recebe", valor: medias.receitas },
    { rotulo: "Investe", valor: medias.investimentos },
    { rotulo: medias.saldo < 0 ? "Falta" : "Sobra", valor: Math.abs(medias.saldo) },
  ];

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

  return (
    <div className="space-y-4">
      <Entrada>
        <section className="grid items-center gap-8 rounded-2xl bg-abismo p-5 text-white shadow-lg shadow-abismo/25 sm:p-8 lg:grid-cols-[19rem_minmax(0,1fr)]">
          <div>
            <h2 className="titulo-degrade degrade-claro text-base">Você gasta em média por mês</h2>
            <div className="text-5xl font-bold tabular-nums tracking-tight text-white sm:text-6xl">
              <ValorAnimado valor={medias.despesas} oculto={oculto} semCentavos />
            </div>
            <div className="mt-1 flex items-center gap-1 text-white">
              <p className="text-sm">{terminaNoMesPassado && quantidade > 1 ? `${quando}, sem contar ${nomeDoMes(mesAtual, "MMMM")}` : quando}</p>
              {ultimo === mesAtual && (
                <Informacao sobre="o mês atual nas médias">{nomeDoMes(ultimo, "MMMM").replace(/^./, (letra) => letra.toUpperCase())} ainda não acabou, então as médias podem mudar.</Informacao>
              )}
            </div>
            <dl className="mt-7 grid grid-cols-3 gap-4">
              {outrasMedias.map(({ rotulo, valor }) => (
                <div key={rotulo} className="flex flex-col justify-end">
                  <dt className="text-sm text-white">{rotulo}</dt>
                  <dd className="whitespace-nowrap text-lg font-semibold tabular-nums text-white">
                    <ValorAnimado valor={valor} oculto={oculto} semCentavos />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="min-w-0">
            <CurvasDaAnalise meses={analise.meses} oculto={oculto} />
          </div>
        </section>
      </Entrada>

      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Card titulo="No que você gasta" legenda={`Média por mês ${quando}`}>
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
                      <strong className="text-4xl tabular-nums text-texto">{formatarParte(percentual, { oculto })}</strong>
                      <span className="max-w-32 text-sm text-texto-suave">dos gastos são em {nome}</span>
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
                    <strong className="text-xl tabular-nums text-texto">{formatarParte(forma.percentual, { oculto })}</strong>
                  </p>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <div className="grid items-stretch gap-4 lg:grid-cols-2">
        <Card titulo={`O que mudou em ${nomeDoMes(ultimo, terminaNoMesPassado || ultimo === mesAtual ? "MMMM" : "MMMM [de] YYYY")}`} legenda="Comparado com a média dos meses anteriores">
          {analise.mudancas.length === 0 && <Vazio>Ainda não há dois meses para comparar, ou os gastos ficaram iguais.</Vazio>}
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

        <Card titulo="Gastos que se repetem" legenda="Quanto cada um custa, em média, por mês">
          {analise.repetidos.length === 0 && <Vazio>Aqui aparecem os gastos que se repetem em pelo menos 3 meses. Ainda não há nenhum.</Vazio>}
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {analise.repetidos.slice(0, REPETIDOS).map((repetido) => (
              <li key={repetido.descricao} className="max-w-full rounded-3xl border border-borda px-4 py-2 text-texto wrap-break-word">
                {repetido.descricao} <strong className="ml-1.5 whitespace-nowrap tabular-nums">{dinheiro(repetido.media)}</strong>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {categoriaAberta && (
        <ModalGastosCategoria
          categoria={nomeDa(categoriaAberta.categoriaId)}
          periodo={nomeDoPeriodo(analisado)}
          total={categoriaAberta.total}
          percentual={formatarParte(categoriaAberta.percentual, { oculto })}
          gastos={analise.despesas.filter((d) => d.categoriaId === categoriaAberta.categoriaId)}
          onFechar={() => setAberta(null)}
        />
      )}
    </div>
  );
}
