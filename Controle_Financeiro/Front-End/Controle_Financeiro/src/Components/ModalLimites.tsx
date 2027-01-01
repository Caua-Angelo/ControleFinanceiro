import { useRef, useState, type ChangeEvent } from "react";
import { createPortal } from "react-dom";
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
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos, type ProblemasDosCampos } from "../Utils/useErrosDosCampos";
import { atributosDoValor, valorParaCampo } from "../Utils/valorEmReais";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { simboloDaMoeda } from "../Utils/moeda";
import { Informacao } from "./Informacao";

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
      const salvos = await definirOrcamentos(novos);
      toast.success("Limites salvos.");
      onSalvou(salvos);
    } catch (error) {
      console.error(error);
      toast.error(mensagemErroApi(error, "Não foi possível salvar os limites. Tente de novo."));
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

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Limites de gasto"
      className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <form
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault();
          salvar();
        }}
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col rounded-2xl border border-superficie/60 bg-superficie p-5 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          aria-label="Fechar limites"
          onClick={fechar}
          disabled={salvando}
          className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="flex items-center gap-1 text-texto-suave pr-10 mb-4">
          <h2 className="titulo-degrade text-2xl font-bold tracking-tight">Limites de gasto</h2>
          <Informacao sobre="os limites">Valem para todos os meses, em % da receita ou em reais. Deixe vazio para não ter limite.</Informacao>
        </div>

        {deDespesa.length === 0 ? (
          <p className="py-6 text-center text-sm text-texto-suave">Não foi possível carregar as categorias. Atualize a página.</p>
        ) : (
          <>
            <div className="-mx-1 min-h-0 flex-1 space-y-2 overflow-y-auto px-1 py-1">
              <div className="rounded-xl bg-espuma p-3">{linha(TOTAL, "Total de gastos")}</div>
              {deDespesa.map((categoria) => linha(categoria.id, categoria.descricao))}
            </div>
            <button
              type="submit"
              disabled={salvando}
              className="botao-cheio mt-5 rounded-xl bg-tinta px-4 py-3 text-sm font-semibold text-white transition hover:bg-tinta-escura disabled:opacity-50"
            >
              {salvando ? "Salvando..." : "Salvar limites"}
            </button>
          </>
        )}
      </form>
      {confirmacao}
    </div>,
    document.body,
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

const CLASSE_ENTRADA = `w-28 shrink-0 rounded-xl border border-borda bg-superficie px-3 py-2.5 text-sm text-texto shadow-sm outline-none transition placeholder:text-texto-suave focus:border-tinta focus:ring-4 focus:ring-tinta/15 sm:w-36 ${CLASSE_CAMPO_COM_ERRO}`;

function LinhaDoLimite({ id, nome, campo, receita, erros, onMudar }: LinhaDoLimiteProps) {
  const { oculto } = useValoresVisiveis();
  const entrada = useRef<HTMLInputElement>(null);
  const percentual = campo.unidade === "%" ? lerPercentual(campo.texto) : null;
  const emReais = percentual === null ? null : limiteEmReais({ valor: null, percentual }, receita.valor);

  const descricao = emReais === null ? undefined : `${id}-reais`;
  const atributos = { ref: entrada, id, placeholder: "Sem limite", "aria-describedby": descricao, ...erros.marcar(id, descricao), className: CLASSE_ENTRADA };

  return (
    <div>
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0 flex-1">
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
            className={`h-10 w-10 text-sm font-bold outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-tinta/40 ${
              campo.unidade === unidade ? "bg-marcado text-white" : "text-texto-suave hover:bg-espuma"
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
