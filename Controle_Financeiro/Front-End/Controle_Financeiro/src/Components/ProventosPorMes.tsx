import { useState, type KeyboardEvent } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { formatarValor } from "../Utils/formatarValor";
import type { MesDeProventos, Proventos } from "../Utils/proventos";
import { valorSemCentavos } from "../Utils/resumo";

/** Altura da maior barra, em px. */
const ALTURA = 150;
/** Uma barra de poucos reais ao lado de uma grande ainda precisa aparecer. */
const ALTURA_MINIMA = 5;
/** Com os valores escondidos, todas as barras têm esta altura. */
const ALTURA_OCULTA = 80;
const PROXIMOS = 3;
/** Quantas letras de número cabem em cima de cada barra, conforme a quantidade de meses. Acima disso, só no mês apontado. */
const LETRAS_QUE_CABEM: Record<number, { celular: number; computador: number }> = {
  7: { celular: 5, computador: 9 },
  13: { celular: 3, computador: 5 },
  25: { celular: 0, computador: 0 },
};

const nomeDoMes = (chave: string, formato: string) => dayjs(`${chave}-01`).locale("pt-br").format(formato);
const totalDo = (mes: MesDeProventos) => mes.recebido + mes.aReceber;
const numero = (valor: number) => (valor > 0 && valor < 0.5 ? "<1" : valorSemCentavos(valor).replace("R$", "").trim());

function alturas(mes: MesDeProventos, maior: number, oculto: boolean) {
  const partes = [mes.recebido, mes.aReceber];
  const quantas = partes.filter((parte) => parte > 0).length;
  return partes.map((parte) => {
    if (parte <= 0) return 0;
    return oculto ? ALTURA_OCULTA / quantas : Math.max(ALTURA_MINIMA, (parte / maior) * ALTURA);
  });
}

/** Barras dos proventos mês a mês e a lista de pagamentos: os próximos ou os do mês apontado. */
export function ProventosPorMes({ proventos, oculto }: { proventos: Proventos; oculto: boolean }) {
  const { meses, futuros } = proventos;
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const atual = (meses.length - 1) / 2;
  // Ao trocar o período, o mês que estava apontado pode não existir mais.
  const posicao = meses.findIndex((mes) => mes.chave === escolhido);
  const apontado = posicao < 0 ? null : posicao;
  const maior = Math.max(...meses.map(totalDo));

  const cabem = LETRAS_QUE_CABEM[meses.length];
  const letras = Math.max(...meses.map((mes) => numero(totalDo(mes)).length));
  const numeroFixo = letras <= cabem.celular ? "" : letras <= cabem.computador ? "max-sm:hidden" : "hidden";
  const muitos = meses.length > 13;

  const descrever = (mes: MesDeProventos) =>
    `${nomeDoMes(mes.chave, "MMMM [de] YYYY")}: recebido ${formatarValor(mes.recebido, { oculto })}, a receber ${formatarValor(mes.aReceber, { oculto })}`;

  function aoTeclar(evento: KeyboardEvent) {
    const de = apontado ?? atual;
    const destinos: Record<string, number> = { ArrowRight: de + 1, ArrowUp: de + 1, ArrowLeft: de - 1, ArrowDown: de - 1, Home: 0, End: meses.length - 1 };
    if (!(evento.key in destinos)) return;
    evento.preventDefault();
    setEscolhido(meses[Math.min(meses.length - 1, Math.max(0, destinos[evento.key]))].chave);
  }

  const pagamentos = apontado === null ? futuros.slice(0, PROXIMOS) : meses[apontado].pagamentos;
  const tituloDaLista = apontado === null ? "Próximos pagamentos" : `Pagamentos de ${nomeDoMes(meses[apontado].chave, "MMMM [de] YYYY")}`;

  return (
    <div className="min-w-0">
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-white">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3.5 rounded-sm bg-receita-clara" />
          Recebido
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3.5 rounded-sm border-2 border-receita-clara bg-receita-clara/20" />A receber
        </li>
      </ul>

      <ul className="sr-only text-white">
        {meses.map((mes) => (
          <li key={mes.chave}>{descrever(mes)}</li>
        ))}
      </ul>

      <div
        role="slider"
        tabIndex={0}
        aria-label="Mês dos proventos"
        aria-valuemin={1}
        aria-valuemax={meses.length}
        aria-valuenow={(apontado ?? atual) + 1}
        aria-valuetext={descrever(meses[apontado ?? atual])}
        onKeyDown={aoTeclar}
        onFocus={() => setEscolhido((mes) => mes ?? meses[atual].chave)}
        onBlur={() => setEscolhido(null)}
        // No toque, o ponteiro sai assim que o dedo levanta: o mês tocado continua escolhido.
        onPointerLeave={(evento) => evento.pointerType !== "touch" && setEscolhido(null)}
        className="mt-3 flex rounded-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50"
      >
        {meses.map((mes, i) => {
          const total = totalDo(mes);
          const [cheia, tracejada] = alturas(mes, maior, oculto);
          const ativo = apontado === i;
          // Só as barras apagam: o número e o mês precisam continuar legíveis.
          const apagada = apontado === null || ativo ? "" : "opacity-50";
          return (
            <div
              key={mes.chave}
              aria-hidden="true"
              data-testid="mes"
              onPointerEnter={() => setEscolhido(mes.chave)}
              className="flex min-w-0 flex-1 flex-col items-center px-px sm:px-1"
            >
              <div className="flex w-full flex-col items-center justify-end" style={{ height: ALTURA + 20 }}>
                {!oculto && total > 0 && (
                  <span data-testid="numero" className={`contorno-abismo whitespace-nowrap text-xs leading-5 font-semibold tabular-nums text-white ${ativo ? "" : numeroFixo}`}>
                    {numero(total)}
                  </span>
                )}
                {tracejada > 0 && (
                  <span
                    data-testid="barra-a-receber"
                    className={`w-full max-w-9 shrink-0 rounded-t-md border-2 border-dashed border-receita-clara bg-receita-clara/20 transition-opacity ${apagada}`}
                    style={{ height: tracejada }}
                  />
                )}
                {cheia > 0 && <span data-testid="barra-recebida" className={`w-full max-w-9 shrink-0 bg-receita-clara transition-opacity ${apagada} ${tracejada > 0 ? "" : "rounded-t-md"}`} style={{ height: cheia }} />}
                {total === 0 && <span className="h-0.5 w-full max-w-9 bg-tinta-clara/40" />}
              </div>
              <span className={`mt-1.5 h-8 text-center text-[11px] whitespace-nowrap text-white sm:text-xs ${i === atual ? "font-bold" : ""}`}>
                {(!muitos || i % 4 === 0) && <span data-testid="mes-da-barra">{nomeDoMes(mes.chave, muitos ? "MMM/YY" : "MMM")}</span>}
                {!muitos && mes.chave.endsWith("-01") && <span className="block">{mes.chave.slice(0, 4)}</span>}
              </span>
            </div>
          );
        })}
      </div>

      <div className="min-h-34 sm:min-h-18">
        <h3 className="text-sm text-white">{tituloDaLista}</h3>
        {pagamentos.length === 0 && <p className="mt-2 text-sm text-white">{apontado === null ? "Nenhum provento previsto." : "Nenhum provento neste mês."}</p>}
        <ul aria-label={tituloDaLista} className="mt-2 flex flex-wrap gap-2">
          {pagamentos.map(({ id, data, ativo, valor }) => (
            <li key={id} className="max-w-full rounded-full bg-white/10 px-3 py-1 text-sm text-white wrap-break-word">
              {dayjs(data).format("DD/MM")} {ativo} <strong className="ml-1 whitespace-nowrap tabular-nums">{formatarValor(valor, { oculto })}</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
