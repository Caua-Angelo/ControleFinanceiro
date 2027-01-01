import { useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { formatarPercentual, formatarValor, formatarValorCurto } from "../Utils/formatarValor";
import { carteiraEm, duracao, marcasDoTempo, proventosDoAno, type Simulacao } from "../Utils/projecao";
import { valorSemCentavos } from "../Utils/resumo";
import { guardarSimulacao, lerSimulacao, type EscolhasDaSimulacao } from "../Utils/simulacao";
import { AreaArrastavel } from "./AreaArrastavel";
import { ColunasDosProventos } from "./ColunasDosProventos";
import { CamposDaSimulacao } from "./CamposDaSimulacao";
import { Informacao } from "./Informacao";

const GRAFICOS = [
  { nome: "Patrimônio", titulo: "Seu patrimônio" },
  { nome: "Proventos", titulo: "Seus proventos" },
];

interface ProjecaoDeDividendosProps {
  investido: number;
  /** Proventos por ano, em %. */
  taxa: number;
  /** Falso quando a taxa é só um exemplo, porque a conta não tem histórico. */
  daConta: boolean;
  oculto: boolean;
}

/** Quanto o patrimônio e os proventos cresceriam nos próximos anos: um gráfico por vez, com os mesmos dados. */
export function ProjecaoDeDividendos({ investido, taxa, daConta, oculto }: ProjecaoDeDividendosProps) {
  const [escolhas, setEscolhas] = useState(lerSimulacao);
  const [grafico, setGrafico] = useState(GRAFICOS[0]);
  const { aporte, anos } = escolhas;
  const simulacao: Simulacao = { ...escolhas, carteira: escolhas.carteira ?? investido, dividendos: escolhas.taxa ?? taxa };
  const escolheuTaxa = escolhas.taxa !== null;
  const meses = anos * 12;
  const patrimonio = (i: number) => carteiraEm(simulacao, aporte, i);
  const dinheiro = (valor: number) => valorSemCentavos(valor, { oculto });
  const mes = (i: number) => dayjs().startOf("month").add(i, "month").locale("pt-br");

  function mudar(novas: EscolhasDaSimulacao) {
    setEscolhas(novas);
    guardarSimulacao(novas);
  }

  return (
    <>
      <div className="px-4 text-center">
        <div role="group" aria-label="O que a simulação mostra" className="mb-5 flex justify-center gap-1 text-sm font-semibold">
          {GRAFICOS.map((opcao) => (
            <button
              key={opcao.nome}
              type="button"
              aria-pressed={opcao === grafico}
              onClick={() => setGrafico(opcao)}
              className={`min-h-10 rounded-full px-4 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50 ${opcao === grafico ? "bg-white/15" : "hover:bg-white/10"}`}
            >
              {opcao.nome}
            </button>
          ))}
        </div>
        <h2 className="titulo-degrade degrade-claro mx-auto text-4xl leading-tight font-semibold tracking-tight sm:text-6xl">
          {grafico.titulo}
          <br />
          daqui a {duracao(meses)}
        </h2>
        <div className="mt-2 flex items-center justify-center gap-1 text-white">
          <p className="text-sm">Estimativa</p>
          <Informacao sobre="a estimativa">
            Não é uma promessa. Ela conta {formatarPercentual(escolhas.variacao, { casas: 2 })} de variação e{" "}
            {formatarPercentual(simulacao.dividendos, { oculto: oculto && daConta && !escolheuTaxa, casas: 2 })} de dividendos por ano
            {escolheuTaxa ? "" : daConta ? ", o que os seus investimentos pagaram nos últimos 12 meses" : ", só como exemplo, porque ainda não há proventos suficientes na sua conta"}.
          </Informacao>
        </div>
      </div>

      <div className="mt-7 mb-8">
        <CamposDaSimulacao escolhas={escolhas} investido={investido} taxa={taxa} daConta={daConta} oculto={oculto} onMudar={mudar} />
      </div>

      {grafico.nome === "Proventos" ? (
        <ColunasDosProventos anos={anos} totalDoAno={(ano) => proventosDoAno(simulacao, aporte, ano)} patrimonioNoAno={(ano) => formatarValor(patrimonio(ano * 12), { oculto })} escrever={(valor) => formatarValorCurto(valor, { oculto })} />
      ) : (
        <AreaArrastavel
          key={meses}
          rotulo="Mês da simulação"
          cor="text-tinta-clara"
          ateAsBordas
          ultima={meses}
          comecaEm={meses}
          curva={patrimonio}
          // Com variação negativa, o maior valor pode estar no meio do caminho.
          maior={Math.max(...Array.from({ length: meses + 1 }, (_, i) => patrimonio(i)))}
          descrever={(i) => `${mes(i).format("MMMM [de] YYYY")}: ${dinheiro(patrimonio(i))}`}
          ficha={(i) => [
            { valor: mes(i).format("MMM/YY"), rotulo: duracao(i), largura: "w-[6.6rem] sm:w-32" },
            { valor: dinheiro(patrimonio(i)), rotulo: "Patrimônio", ponto: "cheio", largura: "min-w-24 sm:min-w-28" },
          ]}
          marcas={marcasDoTempo(meses).map((i) => ({ posicao: i, nome: duracao(i), detalhe: dinheiro(patrimonio(i)) }))}
        />
      )}

    </>
  );
}
