import { useMemo, useState } from "react";
import dayjs from "dayjs";

import type { CartaoResponse } from "../Services/CartaoService";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { analisar } from "../Utils/analise";
import type { TransacaoComCartao } from "../Utils/mesesLancamento";
import type { PeriodoEvolucao } from "../Utils/periodoEvolucao";
import { montarCarteira, montarVendas } from "../Utils/carteira";
import { taxaDeProventos, totalInvestido } from "../Utils/projecao";
import { analisarProventos } from "../Utils/proventos";
import { useCotacoes } from "../Utils/useCotacoes";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { CardDaAnalise, Vazio } from "./CardDaAnalise";
import { Entrada } from "./Entrada";
import { NoQueVoceInveste } from "./NoQueVoceInveste";
import { ProjecaoDeDividendos } from "./ProjecaoDeDividendos";
import { ProventosEmArea } from "./ProventosEmArea";
import { SuaCarteira } from "./SuaCarteira";
import { VendasDeAtivos } from "./VendasDeAtivos";

interface AbaInvestimentosProps {
  transacoes: TransacaoComCartao[];
  compras: CompraParceladaResponse[];
  cartoes: CartaoResponse[];
  periodo: PeriodoEvolucao;
  /** Falso quando alguma consulta falhou: um total de dados incompletos sairia errado. */
  dadosCompletos: boolean;
}

/** Aba "Investimentos" do Resumo: a carteira, os proventos, a projeção de dividendos, as vendas e onde o dinheiro foi investido. */
export function AbaInvestimentos({ transacoes, compras, cartoes, periodo, dadosCompletos }: AbaInvestimentosProps) {
  const { oculto } = useValoresVisiveis();
  const [verProjecao, setVerProjecao] = useState(false);
  const analise = useMemo(() => analisar(transacoes, compras, cartoes, periodo, dayjs()), [transacoes, compras, cartoes, periodo]);
  const proventos = useMemo(() => analisarProventos(transacoes, periodo, dayjs()), [transacoes, periodo]);
  const taxa = useMemo(() => taxaDeProventos(transacoes, dayjs()), [transacoes]);
  const investido = useMemo(() => totalInvestido(transacoes, dayjs()), [transacoes]);

  const cotacoes = useCotacoes();
  const carteira = useMemo(() => montarCarteira(transacoes, cotacoes.precos, dayjs()), [transacoes, cotacoes.precos]);
  const vendas = useMemo(() => montarVendas(transacoes, dayjs()), [transacoes]);

  if (!dadosCompletos) {
    return (
      <CardDaAnalise titulo="Investimentos">
        <Vazio>Não foi possível carregar todas as transações. Atualize a página para ver os investimentos.</Vazio>
      </CardDaAnalise>
    );
  }

  return (
    <>
      {carteira && <SuaCarteira carteira={carteira} cotacoes={cotacoes} taxaDosProventos={taxa.daConta ? taxa.taxa : null} oculto={oculto} />}
      <Entrada>
        <section data-testid="painel-dos-proventos" className="painel-escuro relative overflow-hidden rounded-2xl pt-6 text-white shadow-lg shadow-abismo/25">
          {proventos && (
            <div role="group" aria-label="O que o painel mostra" className="mx-5 mb-4 flex w-fit rounded-xl border border-white/20 p-1 text-sm font-semibold sm:absolute sm:top-6 sm:right-6 sm:m-0">
              {[false, true].map((opcao) => (
                <button
                  key={String(opcao)}
                  type="button"
                  aria-pressed={verProjecao === opcao}
                  onClick={() => setVerProjecao(opcao)}
                  className={`alvo-toque rounded-lg px-4 py-1.5 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50 ${verProjecao === opcao ? "bg-tinta" : "hover:bg-white/10"}`}
                >
                  {opcao ? "Simulação" : "Proventos"}
                </button>
              ))}
            </div>
          )}
          {proventos && !verProjecao ? (
            <ProventosEmArea key={`${periodo.de}${periodo.ate}`} proventos={proventos} oculto={oculto} />
          ) : (
            <div className={proventos ? "sm:pt-14" : ""}>
              <ProjecaoDeDividendos investido={investido} {...taxa} oculto={oculto} />
            </div>
          )}
        </section>
      </Entrada>
      <div className={vendas.linhas.length > 0 ? "grid items-start gap-4 xl:grid-cols-2" : ""}>
        {vendas.linhas.length > 0 && <VendasDeAtivos vendas={vendas} oculto={oculto} />}
        <NoQueVoceInveste analise={analise} oculto={oculto} />
      </div>
    </>
  );
}
