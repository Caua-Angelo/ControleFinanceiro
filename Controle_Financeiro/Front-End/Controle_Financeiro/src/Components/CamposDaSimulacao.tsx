import { useId, useState } from "react";

import { formatarPercentual } from "../Utils/formatarValor";
import { simboloDaMoeda } from "../Utils/moeda";
import { lerCampo, LIMITES, PADRAO, type CampoDaSimulacao, type EscolhasDaSimulacao } from "../Utils/simulacao";

const CAMPOS: { campo: CampoDaSimulacao; rotulo: string; unidade: string }[] = [
  { campo: "carteira", rotulo: "Já tenho investido", unidade: "dinheiro" },
  { campo: "aporte", rotulo: "Investir por mês", unidade: "dinheiro" },
  { campo: "variacao", rotulo: "Variação anual", unidade: "%" },
  { campo: "taxa", rotulo: "Dividendos por ano", unidade: "%" },
  { campo: "anos", rotulo: "Tempo", unidade: "anos" },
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
  /** Explicação que aparece com o mouse em cima ou ao entrar no campo. */
  ajuda?: string;
  /** Nulo quando o campo fica vazio: volta ao valor inicial. */
  onMudar: (valor: number | null) => void;
}

function Campo({ campo, rotulo, unidade, valor, escondido, ajuda, onMudar }: CampoProps) {
  const id = useId();
  // Guarda o que está sendo digitado, que pode ainda não ser um número válido.
  const [texto, setTexto] = useState<string | null>(null);
  const [comMouse, setComMouse] = useState(false);
  const [comFoco, setComFoco] = useState(false);
  const vazio = texto?.trim() === "";
  const invalido = texto !== null && !vazio && lerCampo(campo, texto) === null;
  const mostrarAjuda = ajuda !== undefined && !invalido && (comMouse || comFoco);

  return (
    <div
      role="presentation"
      className="relative min-w-0 max-lg:last:col-span-2"
      onMouseEnter={() => setComMouse(true)}
      onMouseLeave={() => setComMouse(false)}
    >
      <div className="flex items-center gap-1 text-white max-lg:text-[13px] max-[359px]:text-xs lg:text-sm">
        <label htmlFor={id} className="whitespace-nowrap">
          {rotulo}
        </label>
        {ajuda && (
          <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center rounded-full border border-white/20 text-[11px] font-semibold max-[359px]:hidden">
            ?
          </span>
        )}
      </div>
      <div
        className={`mt-1.5 flex h-11 items-center gap-2 rounded-xl border bg-oceano px-3 text-white focus-within:ring-4 focus-within:ring-white/40 ${invalido ? "border-despesa-clara" : "border-white/20"}`}
      >
        {unidade === "dinheiro" && <span aria-hidden="true">{simboloDaMoeda()}</span>}
        <input
          id={id}
          inputMode={campo === "variacao" ? "text" : "decimal"}
          onFocus={() => ajuda && setComFoco(true)}
          onKeyDown={(evento) => {
            if (evento.key !== "Escape") return;
            setComFoco(false);
            setComMouse(false);
          }}
          autoComplete="off"
          readOnly={escondido}
          value={escondido ? (unidade === "%" ? "••" : "••••") : (texto ?? escrever(valor))}
          aria-invalid={invalido}
          aria-describedby={invalido ? `${id}-aviso` : ajuda ? `${id}-ajuda` : undefined}
          onChange={(evento) => {
            setTexto(evento.target.value);
            const lido = lerCampo(campo, evento.target.value);
            if (lido !== null) onMudar(lido);
          }}
          onBlur={() => {
            setComFoco(false);
            if (vazio) onMudar(null);
            if (!invalido) setTexto(null);
          }}
          className="w-full min-w-0 bg-transparent text-base font-semibold tabular-nums outline-none"
        />
        {unidade !== "dinheiro" && <span aria-hidden="true">{unidade}</span>}
      </div>
      {ajuda && (
        <p
          id={`${id}-ajuda`}
          role="tooltip"
          className={`absolute top-full z-10 w-full pt-2 max-lg:w-[calc(200%+0.75rem)] lg:left-1/2 lg:w-72 lg:-translate-x-1/2 ${campo === "taxa" ? "max-lg:right-0" : "max-lg:left-0"} ${mostrarAjuda ? "" : "hidden"}`}
        >
          <span className="block rounded-xl border border-white/20 bg-oceano px-4 py-3 text-left text-sm text-white shadow-lg">{ajuda}</span>
        </p>
      )}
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
  /** Dividendos por ano, em %, usados enquanto a pessoa não digita outra taxa. */
  taxa: number;
  /** Falso quando a taxa é só um exemplo. */
  daConta: boolean;
  oculto: boolean;
  onMudar: (escolhas: EscolhasDaSimulacao) => void;
}

/** O que a pessoa pode mudar na simulação. */
export function CamposDaSimulacao({ escolhas, investido, taxa, daConta, oculto, onMudar }: CamposDaSimulacaoProps) {
  const inicial = formatarPercentual(taxa, { oculto: oculto && daConta, casas: 1 });
  const ajudas: Partial<Record<CampoDaSimulacao, string>> = {
    variacao: "Só a valorização: quanto o preço dos seus investimentos sobe ou desce por ano. Não some os dividendos aqui, eles têm um campo próprio.",
    taxa: `Quanto os seus investimentos pagam de dividendos por ano. ${daConta ? `A sua conta recebeu ${inicial} nos últimos 12 meses` : `Começa em ${inicial}, só como exemplo`}, e você pode trocar.`,
  };
  const doInicio = { carteira: investido, taxa };

  return (
    <div role="group" aria-label="Dados da simulação" className="mx-auto max-w-4xl px-4">
      <div className="grid grid-cols-2 items-start gap-3 lg:grid-cols-5">
        {CAMPOS.map(({ campo, rotulo, unidade }) => (
          <Campo
            key={campo}
            campo={campo}
            rotulo={rotulo}
            unidade={unidade}
            valor={escolhas[campo] ?? doInicio[campo as "carteira" | "taxa"]}
            escondido={oculto && (campo === "carteira" || (campo === "taxa" && daConta && escolhas.taxa === null))}
            ajuda={ajudas[campo]}
            onMudar={(valor) => onMudar({ ...escolhas, [campo]: valor ?? PADRAO[campo] })}
          />
        ))}
      </div>
      <label className="mx-auto mt-3 flex min-h-10 w-fit cursor-pointer items-center gap-3 text-white">
        <input
          type="checkbox"
          checked={escolhas.reinvestir}
          onChange={(evento) => onMudar({ ...escolhas, reinvestir: evento.target.checked })}
          className="size-5 accent-tinta focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50"
        />
        Reinvestir dividendos
      </label>
    </div>
  );
}
