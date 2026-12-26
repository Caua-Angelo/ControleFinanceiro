import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import toast from "react-hot-toast";

import { definirOrcamentos, type Orcamento } from "../Services/OrcamentoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { Finalidade } from "../Types/Finalidade";
import { formatarValor } from "../Utils/formatarValor";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { lerLimite, lerPercentual, limiteEmReais, type ReceitaDosLimites } from "../Utils/orcamento";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

type Unidade = "%" | "R$";
interface Campo {
  texto: string;
  unidade: Unidade;
}

/** O limite do total não tem categoria; nenhuma categoria tem id 0. */
const TOTAL = 0;
const VAZIO: Campo = { texto: "", unidade: "%" };
const comVirgula = (texto: string) => texto.replace(".", ",");
const campoDo = ({ valor, percentual }: Orcamento): Campo =>
  percentual != null ? { texto: comVirgula(String(percentual)), unidade: "%" } : { texto: comVirgula((valor ?? 0).toFixed(2)), unidade: "R$" };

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
  const dialogo = useRef<HTMLDivElement>(null);
  const [salvando, setSalvando] = useState(false);
  const [campos, setCampos] = useState<Record<number, Campo>>(() =>
    Object.fromEntries(limites.map((limite) => [limite.categoriaId ?? TOTAL, campoDo(limite)])),
  );

  const deDespesa = categorias.filter((categoria) => categoria.finalidade === Finalidade.Despesa);

  // Com o foco dentro do modal, o Esc funciona logo ao abrir.
  useEffect(() => {
    dialogo.current?.focus();
  }, []);

  async function salvar() {
    const novos: Orcamento[] = [];
    for (const { id, descricao } of [{ id: TOTAL, descricao: "Total de gastos" }, ...deDespesa]) {
      const { texto, unidade } = campos[id] ?? VAZIO;
      if (!texto.trim()) continue;
      const emPercentual = unidade === "%";
      const numero = emPercentual ? lerPercentual(texto) : lerLimite(texto);
      if (numero === null) {
        toast.error(`Informe ${emPercentual ? "uma % de até 100" : "um valor válido"} para "${descricao}" ou deixe vazio.`);
        return;
      }
      novos.push({ categoriaId: id === TOTAL ? null : id, valor: emPercentual ? null : numero, percentual: emPercentual ? numero : null });
    }

    try {
      setSalvando(true);
      const salvos = await definirOrcamentos(novos);
      toast.success("Limites salvos com sucesso!");
      onSalvou(salvos);
    } catch (error) {
      console.error(error);
      toast.error(mensagemErroApi(error, "Erro ao salvar os limites."));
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
      onMudar={(campo) => setCampos((atuais) => ({ ...atuais, [id]: campo }))}
    />
  );

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Limites por mês"
      onKeyDown={(evento) => {
        if (evento.key === "Escape" && !salvando) onFechar();
      }}
      className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <form
        onSubmit={(evento) => {
          evento.preventDefault();
          salvar();
        }}
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col rounded-2xl border border-superficie/60 bg-superficie p-5 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          aria-label="Fechar limites"
          onClick={onFechar}
          disabled={salvando}
          className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <h2 className="titulo-degrade pr-10 text-2xl font-bold tracking-tight">Limites por mês</h2>
        <p className="mb-4 mt-1 text-sm text-texto-suave">Valem para todos os meses, em % da receita ou em reais. Deixe vazio para não ter limite.</p>

        {deDespesa.length === 0 ? (
          <p className="py-6 text-center text-sm text-texto-suave">Crie primeiro uma categoria de despesa, na tela Categorias.</p>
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
    </div>,
    document.body,
  );
}

interface LinhaDoLimiteProps {
  id: string;
  nome: string;
  campo: Campo;
  receita: ReceitaDosLimites;
  onMudar: (campo: Campo) => void;
}

function LinhaDoLimite({ id, nome, campo, receita, onMudar }: LinhaDoLimiteProps) {
  const { oculto } = useValoresVisiveis();
  const entrada = useRef<HTMLInputElement>(null);
  const percentual = campo.unidade === "%" ? lerPercentual(campo.texto) : null;
  const emReais = percentual === null ? null : limiteEmReais({ valor: null, percentual }, receita.valor);

  return (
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
        {(["%", "R$"] as const).map((unidade) => (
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
            {unidade}
          </button>
        ))}
      </div>
      <input
        ref={entrada}
        id={id}
        inputMode="decimal"
        placeholder="Sem limite"
        aria-describedby={emReais === null ? undefined : `${id}-reais`}
        value={campo.texto}
        onChange={(e) => onMudar({ ...campo, texto: e.target.value })}
        className="w-28 shrink-0 rounded-xl border border-borda bg-superficie px-3 py-2.5 text-sm text-texto shadow-sm outline-none transition placeholder:text-texto-suave focus:border-tinta focus:ring-4 focus:ring-tinta/15 sm:w-36"
      />
    </div>
  );
}
