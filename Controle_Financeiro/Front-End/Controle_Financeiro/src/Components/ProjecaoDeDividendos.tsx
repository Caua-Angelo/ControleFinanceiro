import { useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { carteiraEm, dividendosEm, duracao, marcasDoTempo, type Simulacao } from "../Utils/projecao";
import { valorSemCentavos } from "../Utils/resumo";
import { guardarSimulacao, lerSimulacao, type EscolhasDaSimulacao } from "../Utils/simulacao";
import { useNumeroAnimado } from "../Utils/useNumeroAnimado";
import { AreaArrastavel } from "./AreaArrastavel";
import { CamposDaSimulacao } from "./CamposDaSimulacao";

/** A linha começa a 60% do tempo, para mostrar os dois lados da área. */
const COMECO = 0.6;
const semCifrao = (valor: number) => valorSemCentavos(valor).replace(/^R\$\s*/, "");
const percentual = (valor: number) => `${valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;

/** Quanto a carteira pagaria por mês em dividendos nos próximos anos, com dois aportes para comparar. */
export function ProjecaoDeDividendos({ investido, oculto }: { investido: number; oculto: boolean }) {
  const [escolhas, setEscolhas] = useState(lerSimulacao);
  const [comparando, setComparando] = useState(false);
  const { aporte, comparar, anos, dividendos, variacao, reinvestir } = escolhas;
  const principal = comparando ? comparar : aporte;
  const outro = comparando ? aporte : comparar;
  const [aporteNaTela] = useNumeroAnimado(principal, principal, 600);

  const simulacao: Simulacao = { carteira: escolhas.carteira ?? investido, anos, dividendos, variacao, reinvestir };
  const meses = anos * 12;
  const dinheiro = (valor: number) => valorSemCentavos(valor, { oculto });
  const mes = (i: number) => dayjs().startOf("month").add(i, "month").locale("pt-br");
  // Com variação negativa, o maior valor pode estar no meio do caminho.
  const maior = Math.max(...Array.from({ length: meses + 1 }, (_, i) => dividendosEm(simulacao, Math.max(aporte, comparar), i)));

  function mudar(novas: EscolhasDaSimulacao) {
    setEscolhas(novas);
    guardarSimulacao(novas);
  }

  return (
    <>
      <div className="px-4 text-center">
        <h2 className="titulo-degrade degrade-claro mx-auto text-4xl leading-tight font-semibold tracking-tight sm:text-6xl">
          Seus proventos
          <br />
          daqui a {duracao(meses)}
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-base text-balance text-tinta-clara sm:text-lg">Arraste a linha e veja quanto você receberia por mês em cada data.</p>
        <div role="group" aria-label="Quanto você investe por mês" className="mt-6 flex flex-wrap justify-center gap-1 text-sm font-semibold sm:text-base">
          {[aporte, comparar].map((valor, i) => {
            const ativo = comparando === (i === 1);
            return (
              <button
                key={i}
                type="button"
                aria-pressed={ativo}
                onClick={() => setComparando(i === 1)}
                className={`min-h-11 rounded-full px-4 whitespace-nowrap tabular-nums transition focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50 sm:px-5 ${ativo ? "bg-tinta" : "hover:bg-white/10"}`}
              >
                Investir {valorSemCentavos(valor)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        <AreaArrastavel
          key={meses}
          rotulo="Mês da simulação"
          ultima={meses}
          comecaEm={Math.round(meses * COMECO)}
          curva={(i) => dividendosEm(simulacao, aporteNaTela, i)}
          segunda={(i) => dividendosEm(simulacao, outro, i)}
          maior={maior}
          descrever={(i) => `${mes(i).format("MMMM [de] YYYY")}: ${dinheiro(dividendosEm(simulacao, principal, i))} por mês, com ${dinheiro(carteiraEm(simulacao, principal, i))} na carteira`}
          ficha={(i) => [
            { valor: mes(i).format("MMM/YY"), rotulo: duracao(i), largura: "w-[6.6rem] sm:w-32" },
            { valor: dinheiro(dividendosEm(simulacao, aporteNaTela, i)), rotulo: "Por mês", ponto: "cheio", largura: "min-w-[4.4rem] sm:min-w-20" },
            { valor: dinheiro(dividendosEm(simulacao, outro, i)), rotulo: `Investindo ${semCifrao(outro)}`, noCelular: `Com ${semCifrao(outro)}`, ponto: "claro", largura: "min-w-[4.6rem] sm:min-w-24" },
            { valor: dinheiro(carteiraEm(simulacao, aporteNaTela, i)), rotulo: "Na carteira", largura: "min-w-24 max-sm:hidden" },
          ]}
          marcas={marcasDoTempo(meses).map((i) => ({ posicao: i, nome: duracao(i), detalhe: dinheiro(dividendosEm(simulacao, principal, i)) }))}
        />
      </div>

      <p className="mx-auto max-w-4xl px-4 pt-4 text-center text-sm text-white">
        É uma estimativa, não uma promessa. A conta considera que os investimentos pagam {percentual(dividendos)} ao ano, que {reinvestir ? "tudo é investido de novo" : "nada é investido de novo"} e que o preço
        deles muda {percentual(variacao)} ao ano. A linha roxa mostra como ficaria investindo {valorSemCentavos(outro)} por mês.
      </p>
      <CamposDaSimulacao escolhas={escolhas} investido={investido} oculto={oculto} onMudar={mudar} />
    </>
  );
}
