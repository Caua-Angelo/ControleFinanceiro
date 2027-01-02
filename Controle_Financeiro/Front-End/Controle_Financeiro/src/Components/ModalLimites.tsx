import { useRef, useState, type ChangeEvent } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import toast from "react-hot-toast";

import { definirOrcamentos, type Orcamento } from "../Services/OrcamentoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { Finalidade } from "../Types/Finalidade";
import { formatarValor } from "../Utils/formatarValor";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { lerValor } from "../Utils/lerValor";
import { lerPercentual, limiteEmReais, type ReceitaDosLimites } from "../Utils/orcamento";
import { useDialogo } from "../Utils/useDialogo";
import { useErrosDosCampos, type ProblemasDosCampos } from "../Utils/useErrosDosCampos";
import { atributosDoValor, valorParaCampo } from "../Utils/valorEmReais";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { simboloDaMoeda } from "../Utils/moeda";
import { BotoesDaJanela } from "./BotoesDaJanela";
import { CAMPO_SEM_LARGURA } from "./pecas";
import { Janela } from "./Janela";

type Unidade = "%" | "dinheiro";
interface Campo {
  texto: string;
  unidade: Unidade;
}

/** O limite do total não tem categoria; nenhuma categoria tem id 0. */
const TOTAL = 0;
const VAZIO: Campo = { texto: "", unidade: "%" };
const comVirgula = (texto: string) => texto.replace(".", ",");
const campoDo = ({ valor, percentual }: Orcamento): Campo =>
  percentual != null ? { texto: comVirgula(String(percentual)), unidade: "%" } : { texto: valorParaCampo(valor ?? 0), unidade: "dinheiro" };

/** Os campos com algo escrito, para saber se a pessoa mudou alguma coisa. */
const preenchidos = (campos: Record<number, Campo>) =>
  JSON.stringify(
    Object.entries(campos)
      .filter(([, campo]) => campo.texto.trim())
      .sort(([a], [b]) => Number(a) - Number(b)),
  );

interface ModalLimitesProps {
  categorias: CategoriaResponse[];
  limites: Orcamento[];
  /** Receita usada para mostrar quanto cada % dá em reais. */
  receita: ReceitaDosLimites;
  onFechar: () => void;
  onSalvou: (limites: Orcamento[]) => void;
}

/** Janela "Definir limites": o total de gastos e cada categoria de despesa, em % da receita ou em reais. */
export function ModalLimites({ categorias, limites, receita, onFechar, onSalvou }: ModalLimitesProps) {
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [iniciais] = useState<Record<number, Campo>>(() =>
    Object.fromEntries(limites.map((limite) => [limite.categoriaId ?? TOTAL, campoDo(limite)])),
  );
  const [campos, setCampos] = useState(iniciais);
  const erros = useErrosDosCampos();
  const { dialogo, fechar, confirmacao } = useDialogo({ onFechar, ocupado: salvando, alterado: preenchidos(campos) !== preenchidos(iniciais) });

  const deDespesa = categorias.filter((categoria) => categoria.finalidade === Finalidade.Despesa);

  async function salvar() {
    const novos: Orcamento[] = [];
    const problemas: ProblemasDosCampos = [];
    for (const { id } of [{ id: TOTAL }, ...deDespesa]) {
      const { texto, unidade } = campos[id] ?? VAZIO;
      if (!texto.trim()) continue;
      const emPercentual = unidade === "%";
      const numero = emPercentual ? lerPercentual(texto) : lerValor(texto);
      if (numero === null) {
        problemas.push([`limite-${id}`, emPercentual ? "Escreva uma porcentagem de até 100 ou deixe vazio." : "Escreva um valor maior que zero ou deixe vazio."]);
        continue;
      }
      novos.push({ categoriaId: id === TOTAL ? null : id, valor: emPercentual ? null : numero, percentual: emPercentual ? numero : null });
    }
    if (erros.conferir(problemas)) return;

    try {
      setSalvando(true);
      setErro(null);
      const salvos = await definirOrcamentos(novos);
      toast.success("Limites salvos.");
      onSalvou(salvos);
    } catch (error) {
      console.error(error);
      setErro(mensagemErroApi(error, "Não foi possível salvar os limites. Tente de novo."));
      setSalvando(false);
    }
  }

  const linha = (id: number, nome: string) => (
    <LinhaDoLimite
      key={id}
      id={`limite-${id}`}
      nome={nome}
      campo={campos[id] ?? VAZIO}
      receita={receita}
      erros={erros}
      onMudar={(campo) => {
        erros.limpar(`limite-${id}`);
        setCampos((atuais) => ({ ...atuais, [id]: campo }));
      }}
    />
  );

  return (
    <Janela
      dialogo={dialogo}
      titulo="Limites de gasto"
      sobre="os limites"
      informacao="Valem para todos os meses, em % da receita ou em reais. Deixe vazio para não ter limite."
      rotuloFechar="Fechar limites"
      onFechar={fechar}
      ocupado={salvando}
      largura="max-w-lg"
      className="flex flex-col"
      onEnviar={salvar}
      confirmacao={confirmacao}
    >
        <div className="-mx-1 min-h-0 flex-1 space-y-2 overflow-y-auto px-1 py-1">
          <div className="rounded-xl bg-espuma p-3">{linha(TOTAL, "Total de gastos")}</div>
          {deDespesa.map((categoria) => linha(categoria.id, categoria.descricao))}
        </div>
        <BotoesDaJanela className="mt-5" onCancelar={fechar} ocupado={salvando} rotulo="Salvar" erro={erro} />
    </Janela>
  );
}

interface LinhaDoLimiteProps {
  id: string;
  nome: string;
  campo: Campo;
  receita: ReceitaDosLimites;
  erros: ReturnType<typeof useErrosDosCampos>;
  onMudar: (campo: Campo) => void;
}

const CLASSE_ENTRADA = `min-w-0 max-sm:flex-1 sm:w-36 sm:shrink-0 ${CAMPO_SEM_LARGURA}`;

function LinhaDoLimite({ id, nome, campo, receita, erros, onMudar }: LinhaDoLimiteProps) {
  const { oculto } = useValoresVisiveis();
  const entrada = useRef<HTMLInputElement>(null);
  const percentual = campo.unidade === "%" ? lerPercentual(campo.texto) : null;
  const emReais = percentual === null ? null : limiteEmReais({ valor: null, percentual }, receita.valor);

  const descricao = emReais === null ? undefined : `${id}-reais`;
  const atributos = { ref: entrada, id, placeholder: "Sem limite", "aria-describedby": descricao, ...erros.marcar(id, descricao), className: CLASSE_ENTRADA };

  return (
    <div>
    <div className="flex items-center justify-between gap-2 max-sm:flex-wrap">
      <div className="min-w-0 flex-1 max-sm:basis-full">
        <label htmlFor={id} className="block text-sm font-semibold text-texto wrap-break-word">
          {nome}
        </label>
        {emReais !== null && (
          <span id={`${id}-reais`} className="block text-xs text-texto-suave">
            {formatarValor(emReais, { oculto })} pela receita de {dayjs(`${receita.mes}-01`).locale("pt-br").format("MMM")}
          </span>
        )}
      </div>
      <div role="group" aria-label={`Unidade de ${nome}`} className="flex shrink-0 overflow-hidden rounded-xl border border-borda bg-superficie">
        {(["%", "dinheiro"] as const).map((unidade) => (
          <button
            key={unidade}
            type="button"
            aria-pressed={campo.unidade === unidade}
            onClick={() => {
              // 200 reais não viram 200%: ao trocar a unidade, o número é digitado de novo.
              if (unidade !== campo.unidade) onMudar({ texto: "", unidade });
              entrada.current?.focus();
            }}
            className={`h-11 w-10 text-sm font-bold outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-tinta ${
              campo.unidade === unidade ? "bg-tinta text-white" : "text-texto-suave hover:bg-espuma"
            }`}
          >
            {unidade === "dinheiro" ? simboloDaMoeda() : unidade}
          </button>
        ))}
      </div>
      {/* Um campo só nas duas unidades, para o foco ficar nele ao trocar. */}
      <input
        {...atributos}
        {...(campo.unidade === "dinheiro"
          ? atributosDoValor(campo.texto, (texto) => onMudar({ ...campo, texto }))
          : { inputMode: "decimal" as const, value: campo.texto, onChange: (e: ChangeEvent<HTMLInputElement>) => onMudar({ ...campo, texto: e.target.value }) })}
      />
    </div>
    {erros.mensagem(id)}
    </div>
  );
}
