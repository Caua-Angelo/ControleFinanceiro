import { useId, useState } from "react";

import { VALOR_OCULTO } from "../Utils/formatarValor";
import { lerCampo, LIMITES, PADRAO, type CampoDaSimulacao, type EscolhasDaSimulacao } from "../Utils/simulacao";

const CAMPOS: { campo: CampoDaSimulacao; rotulo: string; unidade: string }[] = [
  { campo: "carteira", rotulo: "Já tenho investido", unidade: "R$" },
  { campo: "aporte", rotulo: "Vou investir por mês", unidade: "R$" },
  { campo: "comparar", rotulo: "Comparar com investir por mês", unidade: "R$" },
  { campo: "anos", rotulo: "Por quantos anos", unidade: "anos" },
  { campo: "dividendos", rotulo: "Quanto os investimentos pagam por ano", unidade: "%" },
  { campo: "variacao", rotulo: "Quanto os investimentos sobem ou caem por ano", unidade: "%" },
];

const escrever = (valor: number) => valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
const avisoDo = (campo: CampoDaSimulacao) => {
  const { minimo, maximo, inteiro } = LIMITES[campo];
  return `Use um número ${inteiro ? "inteiro " : ""}de ${escrever(minimo)} a ${escrever(maximo)}.`;
};

interface CampoProps {
  campo: CampoDaSimulacao;
  rotulo: string;
  unidade: string;
  valor: number;
  escondido: boolean;
  onMudar: (valor: number) => void;
}

function Campo({ campo, rotulo, unidade, valor, escondido, onMudar }: CampoProps) {
  const id = useId();
  // Guarda o que está sendo digitado, que pode ainda não ser um número válido.
  const [texto, setTexto] = useState<string | null>(null);
  const invalido = texto !== null && lerCampo(campo, texto) === null;

  return (
    <div className="flex min-w-0 flex-col justify-end">
      <label htmlFor={id} className="block text-sm text-white">
        {rotulo}
      </label>
      <div
        className={`mt-1.5 flex h-11 items-center gap-2 rounded-xl border bg-oceano px-3 text-white focus-within:ring-4 focus-within:ring-white/40 ${invalido ? "border-despesa-clara" : "border-white/20"}`}
      >
        {unidade === "R$" && <span aria-hidden="true">R$</span>}
        <input
          id={id}
          inputMode={campo === "variacao" ? "text" : "decimal"}
          autoComplete="off"
          readOnly={escondido}
          value={escondido ? VALOR_OCULTO.replace("R$", "").trim() : (texto ?? escrever(valor))}
          aria-invalid={invalido}
          aria-describedby={invalido ? `${id}-aviso` : undefined}
          onChange={(evento) => {
            setTexto(evento.target.value);
            const lido = lerCampo(campo, evento.target.value);
            if (lido !== null) onMudar(lido);
          }}
          onBlur={() => !invalido && setTexto(null)}
          className="w-full min-w-0 bg-transparent text-base font-semibold tabular-nums outline-none"
        />
        {unidade !== "R$" && <span aria-hidden="true">{unidade}</span>}
      </div>
      {invalido && (
        <p id={`${id}-aviso`} role="alert" className="mt-1 text-sm text-despesa-clara">
          {avisoDo(campo)}
        </p>
      )}
    </div>
  );
}

interface CamposDaSimulacaoProps {
  escolhas: EscolhasDaSimulacao;
  /** A soma da conta, usada enquanto a pessoa não digita outro valor. */
  investido: number;
  oculto: boolean;
  onMudar: (escolhas: EscolhasDaSimulacao) => void;
}

/** O que a pessoa pode mudar na projeção de dividendos. */
export function CamposDaSimulacao({ escolhas, investido, oculto, onMudar }: CamposDaSimulacaoProps) {
  // "Voltar aos valores iniciais" recria os campos, para apagar também o que estava digitado errado.
  const [versao, setVersao] = useState(0);

  return (
    <div role="group" aria-label="Dados da simulação" className="px-4 pt-5 pb-6 sm:px-8 sm:pb-8">
      <div key={versao} className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 sm:gap-x-5">
        {CAMPOS.map(({ campo, rotulo, unidade }) => (
          <Campo
            key={campo}
            campo={campo}
            rotulo={rotulo}
            unidade={unidade}
            valor={escolhas[campo] ?? investido}
            escondido={oculto && campo === "carteira"}
            onMudar={(valor) => onMudar({ ...escolhas, [campo]: valor })}
          />
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <label className="flex min-h-10 cursor-pointer items-center gap-3 text-white">
          <input
            type="checkbox"
            checked={escolhas.reinvestir}
            onChange={(evento) => onMudar({ ...escolhas, reinvestir: evento.target.checked })}
            className="size-5 accent-tinta focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50"
          />
          Usar o que receber para investir mais
        </label>
        <button
          type="button"
          onClick={() => {
            onMudar(PADRAO);
            setVersao((atual) => atual + 1);
          }}
          className="-mx-3 min-h-10 rounded-lg px-3 text-sm font-semibold text-white underline underline-offset-4 transition hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50"
        >
          Voltar aos valores iniciais
        </button>
      </div>
    </div>
  );
}
