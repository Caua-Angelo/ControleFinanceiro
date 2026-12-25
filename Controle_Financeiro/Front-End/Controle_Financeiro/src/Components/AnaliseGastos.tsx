import { useEffect, useMemo, useState, type ReactNode } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import type { CartaoResponse } from "../Services/CartaoService";
import { consultarCategoria } from "../Services/CategoriaService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { analisar, type GrupoSomado, type MesesDaAnalise } from "../Utils/analise";
import { formatarPercentual, formatarValor } from "../Utils/formatarValor";
import type { TransacaoComCartao } from "../Utils/mesesLancamento";
import { valorSemCentavos } from "../Utils/resumo";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { Entrada } from "./Entrada";
import { ModalGastosCategoria } from "./ModalGastosCategoria";
import { ValorAnimado } from "./ValorAnimado";

const CATEGORIAS_INICIAIS = 6;
const ITENS_POR_LISTA = 5;

const nomeDoMes = (chave: string, formato: string) => dayjs(`${chave}-01`).locale("pt-br").format(formato);

const textoDoPercentual = (percentual: number, oculto: boolean) => (percentual < 1 && !oculto ? "<1%" : formatarPercentual(percentual, { oculto }));

function Card({ titulo, legenda, children }: { titulo: string; legenda?: ReactNode; children: ReactNode }) {
  return (
    <Entrada>
      <section className="h-full rounded-2xl border border-borda bg-white p-4 shadow-lg shadow-abismo/25 sm:p-5">
        <h2 className="titulo-degrade text-base font-bold">{titulo}</h2>
        {legenda && <p className="mt-0.5 text-sm text-texto-suave">{legenda}</p>}
        {children}
      </section>
    </Entrada>
  );
}

function ColunasDoMes({ meses, media, cor, oculto }: { meses: Array<{ chave: string; valor: number }>; media: number; cor: string; oculto: boolean }) {
  const maior = Math.max(1, media, ...meses.map((mes) => mes.valor));
  const poucos = meses.length <= 6;
  const maximo = Math.max(...meses.map((mes) => mes.valor));
  return (
    <div className="mt-4">
      <div className="relative flex h-40 items-end gap-1.5 border-b border-borda pt-6 sm:gap-3">
        {meses.map((mes) => (
          <div key={mes.chave} title={`${nomeDoMes(mes.chave, "MMMM [de] YYYY")}: ${formatarValor(mes.valor, { oculto })}`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
            <span className="sr-only">{`${nomeDoMes(mes.chave, "MMMM [de] YYYY")}: ${formatarValor(mes.valor, { oculto })}`}</span>
            {!oculto && (poucos || mes.valor === maximo) && (
              <span aria-hidden="true" className="z-10 mb-1 whitespace-nowrap rounded bg-white px-1 text-[11px] font-semibold tabular-nums text-abismo">{valorSemCentavos(mes.valor).replace("R$", "").trim()}</span>
            )}
            <span data-testid="coluna-mes" className={`w-full max-w-10 rounded-t ${cor}`} style={{ height: `${(mes.valor / maior) * 82}%` }} />
          </div>
        ))}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-abismo/60"
          style={{ bottom: `calc((100% - 1.5rem) * ${(media / maior) * 0.82})` }}
        />
      </div>
      <div className="mt-1 flex gap-1.5 sm:gap-3" aria-hidden="true">
        {meses.map((mes) => (
          <span key={mes.chave} className="min-w-0 flex-1 text-center text-[11px] text-texto-suave">
            {nomeDoMes(mes.chave, "MMM")}
          </span>
        ))}
      </div>
      <p className="mt-2 flex items-center gap-2 text-xs text-texto-suave">
        <span aria-hidden="true" className="w-5 border-t-2 border-dashed border-abismo/60" /> sua média: {formatarValor(media, { oculto })}
      </p>
    </div>
  );
}

function LinhaComBarra({ nome, valor, percentual, cor, oculto }: { nome: string; valor: string; percentual: number; cor: string; oculto: boolean }) {
  return (
    <>
      <span className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 text-abismo wrap-break-word">{nome}</span>
        <span className="flex shrink-0 items-baseline gap-2 whitespace-nowrap tabular-nums">
          <span className="text-xs text-texto-suave">{valor}</span>
          <strong className="min-w-9 text-right text-abismo">{textoDoPercentual(percentual, oculto)}</strong>
        </span>
      </span>
      <span className="mt-1 block h-2 overflow-hidden rounded-r bg-borda/60" aria-hidden="true">
        {!oculto && <span data-testid="barra-analise" className={`block h-full rounded-r ${cor}`} style={{ width: `${percentual}%` }} />}
      </span>
    </>
  );
}

const Vazio = ({ children }: { children: ReactNode }) => <p className="pt-3 text-sm text-texto-suave">{children}</p>;

const Grupos = ({ grupos, cor, oculto }: { grupos: GrupoSomado[]; cor: string; oculto: boolean }) => (
  <ul className="mt-3 space-y-3 text-sm">
    {grupos.map((grupo) => (
      <li key={grupo.nome}>
        <LinhaComBarra nome={grupo.nome} valor={formatarValor(grupo.total, { oculto })} percentual={grupo.percentual} cor={cor} oculto={oculto} />
      </li>
    ))}
  </ul>
);

interface AnaliseGastosProps {
  transacoes: TransacaoComCartao[];
  compras: CompraParceladaResponse[];
  cartoes: CartaoResponse[];
  meses: MesesDaAnalise;
  /** Falso quando alguma consulta falhou: uma média de dados incompletos sairia errada. */
  dadosCompletos: boolean;
}

/** Aba "Análise" do Resumo: médias e hábitos dos últimos meses fechados. */
export function AnaliseGastos({ transacoes, compras, cartoes, meses, dadosCompletos }: AnaliseGastosProps) {
  const { oculto } = useValoresVisiveis();
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);
  const [categoriasFalharam, setCategoriasFalharam] = useState(false);
  const [mostrarTodas, setMostrarTodas] = useState(false);
  const [aberta, setAberta] = useState<number | null>(null);
  useEffect(() => {
    let cancelado = false;
    consultarCategoria()
      .then((dados) => {
        if (!cancelado) setCategorias(dados);
      })
      .catch((error) => {
        console.error(error);
        if (!cancelado) setCategoriasFalharam(true);
      });
    return () => {
      cancelado = true;
    };
  }, []);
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

  const { medias, anteriores } = analise;
  const dinheiro = (valor: number) => formatarValor(valor, { oculto });
  const nomeDa = (id: number) => categorias.find((c) => c.id === id)?.descricao ?? (categorias.length > 0 || categoriasFalharam ? "Sem categoria" : "Carregando...");
  const primeiro = analise.meses[0].chave;
  const ultimo = analise.meses[analise.meses.length - 1].chave;
  const periodo = primeiro === ultimo ? nomeDoMes(ultimo, "MMM/YY") : `${nomeDoMes(primeiro, "MMM/YY")} a ${nomeDoMes(ultimo, "MMM/YY")}`;
  const categoriasVisiveis = mostrarTodas ? analise.categorias : analise.categorias.slice(0, CATEGORIAS_INICIAIS);
  const restantes = analise.categorias.length - CATEGORIAS_INICIAIS;
  const categoriaAberta = analise.categorias.find((c) => c.categoriaId === aberta);
  const maisCaro = analise.meses.reduce((a, b) => (b.despesas > a.despesas ? b : a));
  const maisBarato = analise.meses.reduce((a, b) => (b.despesas < a.despesas ? b : a));
  const comInvestimento = analise.meses.filter((mes) => mes.investimentos > 0).length;
  const parteDaReceita = (valor: number) => (medias.receitas > 0 ? `${formatarPercentual((valor / medias.receitas) * 100, { oculto })} do que ganha` : null);
  const comparar = (campo: keyof typeof medias) => {
    if (!anteriores || oculto) return null;
    const diferenca = medias[campo] - anteriores[campo];
    if (Math.abs(diferenca) < 1) return "igual ao período anterior";
    return `${valorSemCentavos(Math.abs(diferenca))} ${diferenca > 0 ? "a mais" : "a menos"} que nos ${meses} meses antes`;
  };

  const numeros = [
    { rotulo: "Você gasta", valor: medias.despesas, cor: "text-despesa", parte: parteDaReceita(medias.despesas), antes: comparar("despesas") },
    { rotulo: "Você investe", valor: medias.investimentos, cor: "text-investimento", parte: parteDaReceita(medias.investimentos), antes: comparar("investimentos") },
    { rotulo: "Você ganha", valor: medias.receitas, cor: "text-abismo", parte: null, antes: comparar("receitas") },
    { rotulo: "Sobra", valor: medias.saldo, cor: medias.saldo < 0 ? "text-despesa" : "text-receita", parte: parteDaReceita(medias.saldo), antes: comparar("saldo") },
  ];

  return (
    <div className="space-y-4">
      <Card titulo="Seu mês típico" legenda={`Média por mês, ${primeiro === ultimo ? "em" : "de"} ${periodo}. O mês atual só entra quando fechar.`}>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4">
          {numeros.map((numero) => (
            <div key={numero.rotulo} className="min-w-0">
              <dt className="text-sm text-texto-suave">{numero.rotulo}</dt>
              <dd className={`text-xl font-bold tabular-nums tracking-tight sm:text-3xl ${numero.cor}`}><ValorAnimado valor={numero.valor} oculto={oculto} /></dd>
              {numero.parte && <dd className="mt-0.5 text-xs text-abismo">{numero.parte}</dd>}
              {numero.antes && <dd className="mt-0.5 text-xs text-texto-suave">{numero.antes}</dd>}
            </div>
          ))}
        </dl>
      </Card>

      <div className="grid items-stretch gap-4 lg:grid-cols-2">
        <Card titulo="Gastos mês a mês" legenda={maisCaro.despesas === maisBarato.despesas ? undefined : `Mais caro: ${nomeDoMes(maisCaro.chave, "MMMM")}. Mais barato: ${nomeDoMes(maisBarato.chave, "MMMM")}.`}>
          <ColunasDoMes meses={analise.meses.map((m) => ({ chave: m.chave, valor: m.despesas }))} media={medias.despesas} cor="bg-despesa" oculto={oculto} />
        </Card>
        <Card titulo="Investimentos mês a mês" legenda={`Você investiu em ${comInvestimento} de ${analise.meses.length} ${analise.meses.length === 1 ? "mês" : "meses"}.`}>
          <ColunasDoMes meses={analise.meses.map((m) => ({ chave: m.chave, valor: m.investimentos }))} media={medias.investimentos} cor="bg-investimento" oculto={oculto} />
        </Card>
        <Card titulo="No que você gasta" legenda="Média por mês de cada categoria. Toque para ver os gastos.">
          <ul className="mt-2 text-sm">
            {categoriasVisiveis.map((c) => (
              <li key={c.categoriaId}>
                <button type="button" aria-haspopup="dialog" onClick={() => setAberta(c.categoriaId)} className="-mx-2 block w-[calc(100%+1rem)] rounded-lg px-2 py-1.5 text-left transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30">
                  <LinhaComBarra nome={nomeDa(c.categoriaId)} valor={`${dinheiro(c.media)}/mês`} percentual={c.percentual} cor="bg-tinta" oculto={oculto} />
                </button>
              </li>
            ))}
          </ul>
          {analise.categorias.length === 0 && <Vazio>Nenhum gasto no período.</Vazio>}
          {restantes > 0 && (
            <button
              type="button"
              aria-expanded={mostrarTodas}
              onClick={() => setMostrarTodas((atual) => !atual)}
              className="alvo-toque min-h-6 mt-1.5 text-sm font-semibold text-tinta-escura hover:underline"
            >
              {mostrarTodas ? "Mostrar menos" : `Ver mais ${restantes} ${restantes === 1 ? "categoria" : "categorias"}`}
            </button>
          )}
        </Card>
        <Card titulo="No que você investe" legenda="Total investido no período.">
          {analise.ativos.length === 0 ? (
            <Vazio>Nenhum investimento no período.</Vazio>
          ) : (
            <>
              <Grupos grupos={analise.investimentosPorCategoria} cor="bg-investimento" oculto={oculto} />
              <h3 className="mt-5 text-sm font-bold text-abismo">Onde você mais colocou dinheiro</h3>
              <ol className="mt-1 divide-y divide-borda text-sm">
                {analise.ativos.slice(0, ITENS_POR_LISTA).map((ativo) => (
                  <li key={ativo.nome} className="flex justify-between gap-3 py-2">
                    <span className="min-w-0 text-abismo wrap-break-word">{ativo.nome}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-abismo">{dinheiro(ativo.total)}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </Card>
      </div>

      <div className="grid items-stretch gap-4 lg:grid-cols-3">
        <Card titulo="O que mudou" legenda={`${nomeDoMes(ultimo, "MMMM").replace(/^./, (l) => l.toUpperCase())} comparado com a média dos meses antes dele.`}>
          <ul className="mt-2 divide-y divide-borda text-sm">
            {analise.mudancas.slice(0, ITENS_POR_LISTA).map((m) => (
              <li key={m.categoriaId} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="block text-abismo wrap-break-word">{nomeDa(m.categoriaId)}</span>
                  <span className="block text-xs tabular-nums text-texto-suave">
                    {dinheiro(m.ultimo)}, média {dinheiro(m.media)}
                  </span>
                </span>
                <span className={`shrink-0 text-right font-semibold tabular-nums ${m.diferenca > 0 ? "text-despesa" : "text-receita"}`}>
                  {m.diferenca > 0 ? "▲" : "▼"} {valorSemCentavos(Math.abs(m.diferenca), { oculto })}
                </span>
              </li>
            ))}
          </ul>
          {analise.mudancas.length === 0 && <Vazio>Nada mudou ou ainda não há outro mês para comparar.</Vazio>}
        </Card>
        <Card titulo="Gastos que se repetem" legenda="Mesmo nome em pelo menos metade dos meses.">
          <ul className="mt-2 divide-y divide-borda text-sm">
            {analise.repetidos.slice(0, ITENS_POR_LISTA).map((r) => (
              <li key={r.descricao} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="block text-abismo wrap-break-word">{r.descricao}</span>
                  <span className="block text-xs text-texto-suave">
                    em {r.meses} de {analise.meses.length} meses
                  </span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-abismo">{dinheiro(r.media)}/mês</span>
              </li>
            ))}
          </ul>
          {analise.repetidos.length === 0 && <Vazio>Nenhum gasto se repetiu o bastante.</Vazio>}
        </Card>
        <Card titulo="Como você paga" legenda="Gastos em cada cartão e fora deles.">
          <Grupos grupos={analise.formasDePagar} cor="bg-tinta" oculto={oculto} />
          {analise.formasDePagar.length === 0 && <Vazio>Nenhum gasto no período.</Vazio>}
        </Card>
      </div>

      {categoriaAberta && (
        <ModalGastosCategoria
          categoria={nomeDa(categoriaAberta.categoriaId)}
          periodo={periodo}
          total={categoriaAberta.total}
          percentual={textoDoPercentual(categoriaAberta.percentual, oculto)}
          gastos={analise.despesas.filter((d) => d.categoriaId === categoriaAberta.categoriaId)}
          onFechar={() => setAberta(null)}
        />
      )}
    </div>
  );
}
