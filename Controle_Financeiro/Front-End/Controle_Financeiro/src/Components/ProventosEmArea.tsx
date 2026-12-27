import { useMemo, useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { curvaSuave } from "../Utils/curvaSuave";
import { formatarValor } from "../Utils/formatarValor";
import type { MesDeProventos, Proventos } from "../Utils/proventos";
import { valorSemCentavos } from "../Utils/resumo";
import { AreaArrastavel } from "./AreaArrastavel";
import { ValorAnimado } from "./ValorAnimado";

const PROXIMOS = 3;
const nomeDoMes = (chave: string, formato: string) => dayjs(`${chave}-01`).locale("pt-br").format(formato);

function distancia(meses: number) {
  if (meses === 0) return "Este mês";
  const quantos = `${Math.abs(meses)} ${Math.abs(meses) === 1 ? "mês" : "meses"}`;
  return meses > 0 ? `Daqui a ${quantos}` : `Há ${quantos}`;
}

/** Proventos mês a mês, com o atual no meio, e a lista de pagamentos: os próximos ou os do mês escolhido. */
export function ProventosEmArea({ proventos, oculto }: { proventos: Proventos; oculto: boolean }) {
  const { meses, futuros } = proventos;
  const atual = (meses.length - 1) / 2;
  const muitos = meses.length > 13;
  const [escolhido, setEscolhido] = useState<string | null>(null);
  // Com os valores escondidos, a curva fica reta.
  const totais = useMemo(() => meses.map((mes) => (oculto ? 1 : mes.recebido + mes.aReceber)), [meses, oculto]);
  const curva = useMemo(() => curvaSuave(totais), [totais]);

  const dinheiro = (valor: number) => valorSemCentavos(valor, { oculto });
  const descrever = (mes: MesDeProventos) =>
    `${nomeDoMes(mes.chave, "MMMM [de] YYYY")}: recebido ${formatarValor(mes.recebido, { oculto })}, a receber ${formatarValor(mes.aReceber, { oculto })}`;

  const temFuturos = futuros.length > 0;
  const desde = nomeDoMes(meses[0].chave, "MMMM [de] YYYY");
  // Ao trocar o período, o mês escolhido pode não existir mais.
  const mesEscolhido = meses.find((mes) => mes.chave === escolhido);
  const pagamentos = mesEscolhido ? mesEscolhido.pagamentos : futuros.slice(0, PROXIMOS);
  const tituloDaLista = mesEscolhido ? `Pagamentos de ${nomeDoMes(mesEscolhido.chave, "MMMM [de] YYYY")}` : "Próximos pagamentos";

  return (
    <>
      <div className="px-4 text-center">
        <h2 className="titulo-degrade degrade-claro mx-auto text-4xl leading-tight font-semibold tracking-tight sm:text-6xl">
          {temFuturos ? "Você ainda vai" : "Você recebeu"}
          <br />
          {temFuturos && "receber "}
          <span className="whitespace-nowrap">
            <ValorAnimado valor={temFuturos ? proventos.aReceber : proventos.recebido} oculto={oculto} semCentavos />
          </span>
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-base text-tinta-clara sm:text-lg">
          {temFuturos
            ? `Em proventos até ${nomeDoMes(futuros[futuros.length - 1].data.slice(0, 7), "MMMM [de] YYYY")}. Desde ${desde}, você já recebeu ${dinheiro(proventos.recebido)}.`
            : `Em proventos desde ${desde}.`}
        </p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-tinta-clara">Proventos são os dividendos, juros e rendimentos que os seus investimentos pagam.</p>
      </div>

      <ul className="sr-only text-white">
        {meses.map((mes) => (
          <li key={mes.chave}>{descrever(mes)}</li>
        ))}
      </ul>

      <div className="mt-9">
        <AreaArrastavel
          key={meses.length}
          rotulo="Mês dos proventos"
          ultima={meses.length - 1}
          comecaEm={atual}
          divisa={atual}
          emMarcas
          curva={curva}
          maior={Math.max(...totais) * (oculto ? 2 : 1)}
          onMover={(i) => setEscolhido(i === null ? null : meses[i].chave)}
          descrever={(i) => descrever(meses[i])}
          ficha={(i) => [
            { valor: nomeDoMes(meses[i].chave, "MMM/YY"), rotulo: distancia(i - atual), largura: "w-[6.2rem] sm:w-28" },
            { valor: dinheiro(meses[i].recebido), rotulo: "Recebido", ponto: "cheio", largura: "w-[4.4rem] sm:w-20" },
            { valor: dinheiro(meses[i].aReceber), rotulo: "A receber", ponto: "tracejado", largura: "w-[4.6rem] sm:w-20" },
          ]}
          marcas={meses.flatMap((mes, i) =>
            muitos && i % 4 !== 0
              ? []
              : [{ posicao: i, nome: nomeDoMes(mes.chave, muitos ? "MMM/YY" : "MMM"), detalhe: !muitos && mes.chave.endsWith("-01") ? mes.chave.slice(0, 4) : undefined, destaque: i === atual }],
          )}
        />
      </div>

      <div className="min-h-32 px-4 pt-4 pb-6 text-center sm:min-h-28">
        <h3 className="text-sm text-white">{tituloDaLista}</h3>
        {pagamentos.length === 0 && <p className="mt-2 text-sm text-white">{mesEscolhido ? "Nenhum provento neste mês." : "Nenhum provento previsto."}</p>}
        <ul aria-label={tituloDaLista} className="mt-2 flex flex-wrap justify-center gap-2">
          {pagamentos.map(({ id, data, ativo, valor }) => (
            <li key={id} className="max-w-full rounded-full bg-white/10 px-3 py-1 text-sm text-white wrap-break-word">
              {dayjs(data).format("DD/MM")} {ativo} <strong className="ml-1 whitespace-nowrap tabular-nums">{formatarValor(valor, { oculto })}</strong>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
