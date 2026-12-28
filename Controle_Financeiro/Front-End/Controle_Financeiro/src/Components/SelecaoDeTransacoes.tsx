import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";

import { trocarCategoriaDasTransacoes } from "../Services/TransacaoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { grupoDoLancamento } from "../theme/coresDoTipo";
import { formatarValor } from "../Utils/formatarValor";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { useDialogo } from "../Utils/useDialogo";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { CLASSE_ACAO, CLASSE_ACAO_PERIGO } from "./Button";
import { ModalExcluir } from "./ModalExcluir";

/** O mesmo teto da API para um pedido só. */
const MAXIMO_DA_SELECAO = 500;

const FINALIDADE_DO_TIPO: Record<number, Finalidade> = {
  [TipoTransacao.Receita]: Finalidade.Receita,
  [TipoTransacao.Despesa]: Finalidade.Despesa,
  [TipoTransacao.Investimento]: Finalidade.Investimento,
};

const contar = (quantidade: number, uma: string, varias: string) => `${quantidade} ${quantidade === 1 ? uma : varias}`;

interface BarraDaSelecaoProps {
  /** As transações do filtro atual, de todas as páginas. */
  doFiltro: TransacaoResponse[];
  selecionadas: ReadonlySet<number>;
  onSelecionadas: (ids: Set<number>) => void;
  onSair: () => void;
  categorias: CategoriaResponse[];
  onExcluir: (ids: number[]) => void;
  onAlterou: () => Promise<void>;
}

/** Barra que aparece com "Selecionar": marcar todas do filtro, quantas estão marcadas, excluir e trocar a categoria. */
export function BarraDaSelecao({ doFiltro, selecionadas, onSelecionadas, onSair, categorias, onExcluir, onAlterou }: BarraDaSelecaoProps) {
  const { oculto } = useValoresVisiveis();
  const [janela, setJanela] = useState<"excluir" | "categoria" | null>(null);
  const marcadas = doFiltro.filter((transacao) => selecionadas.has(transacao.id));
  const todas = doFiltro.length > 0 && marcadas.length === doFiltro.length;
  const tipos = new Set(marcadas.map((transacao) => transacao.tipo));
  const tiposDiferentes = tipos.size > 1;

  function abrir(qual: "excluir" | "categoria") {
    if (marcadas.length > MAXIMO_DA_SELECAO) {
      toast.error(`Escolha até ${MAXIMO_DA_SELECAO} transações de cada vez.`);
      return;
    }
    setJanela(qual);
  }

  const somas = { receita: 0, despesa: 0, investimento: 0 };
  marcadas.forEach((transacao) => (somas[grupoDoLancamento(transacao.tipo, transacao.finalidadeCategoria)] += transacao.valor));
  const partes = (
    [
      ["receita", "em receitas"],
      ["despesa", "em despesas"],
      ["investimento", "em investimentos"],
    ] as const
  )
    .filter(([grupo]) => somas[grupo] > 0)
    .map(([grupo, nome]) => `${formatarValor(somas[grupo], { oculto })} ${nome}`);
  const ultima = partes.pop();
  const soma = partes.length > 0 ? `${partes.join(", ")} e ${ultima}` : ultima;

  return (
    <div data-testid="barra-da-selecao" className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-tinta/40 bg-tinta/5 px-4 py-3">
      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-texto">
        <input
          type="checkbox"
          checked={todas}
          onChange={() => onSelecionadas(todas ? new Set() : new Set(doFiltro.map((transacao) => transacao.id)))}
          className="h-4 w-4 accent-tinta"
        />
        Marcar todas as {doFiltro.length}
      </label>
      <span role="status" className="text-sm text-texto-suave">
        {contar(marcadas.length, "selecionada", "selecionadas")}
      </span>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <button type="button" disabled={marcadas.length === 0} onClick={() => abrir("excluir")} className={CLASSE_ACAO_PERIGO}>
          Excluir
        </button>
        <button
          type="button"
          disabled={marcadas.length === 0 || tiposDiferentes}
          aria-describedby={tiposDiferentes ? "motivo-trocar-categoria" : undefined}
          onClick={() => abrir("categoria")}
          className={CLASSE_ACAO}
        >
          Trocar categoria
        </button>
        <button type="button" onClick={onSair} className={CLASSE_ACAO}>
          Cancelar
        </button>
      </div>
      {tiposDiferentes && (
        <p id="motivo-trocar-categoria" className="basis-full text-sm text-texto-suave">
          Para trocar a categoria, marque só transações do mesmo tipo: receitas, despesas ou investimentos.
        </p>
      )}

      {janela === "excluir" && (
        <ModalExcluir
          titulo={`Excluir ${contar(marcadas.length, "transação", "transações")}?`}
          onFechar={() => setJanela(null)}
          onConfirmar={() => {
            onExcluir(marcadas.map((transacao) => transacao.id));
            onSair();
          }}
        >
          {marcadas.length === 1 ? "Ela soma" : "Elas somam"} {soma}. Você pode desfazer logo depois.
        </ModalExcluir>
      )}

      {janela === "categoria" && (
        <ModalTrocarCategoria
          transacoes={marcadas}
          categorias={categorias.filter((categoria) => categoria.finalidade === FINALIDADE_DO_TIPO[marcadas[0].tipo])}
          onFechar={() => setJanela(null)}
          onTrocou={async () => {
            await onAlterou();
            onSair();
          }}
        />
      )}
    </div>
  );
}

interface ModalTrocarCategoriaProps {
  transacoes: TransacaoResponse[];
  /** Só as do tipo das transações. */
  categorias: CategoriaResponse[];
  onFechar: () => void;
  onTrocou: () => Promise<void>;
}

function ModalTrocarCategoria({ transacoes, categorias, onFechar, onTrocou }: ModalTrocarCategoriaProps) {
  const [categoriaId, setCategoriaId] = useState<number | "">("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(false);
  const campo = useRef<HTMLSelectElement>(null);
  const { dialogo, fechar } = useDialogo({ onFechar, ocupado: salvando, focoInicial: campo });
  const quantas = contar(transacoes.length, "transação", "transações");

  async function salvar() {
    if (categoriaId === "") {
      setErro(true);
      campo.current?.focus();
      return;
    }
    try {
      setSalvando(true);
      await trocarCategoriaDasTransacoes(
        transacoes.map((transacao) => transacao.id),
        categoriaId,
      );
      await onTrocou();
      toast.success(`Categoria trocada em ${quantas}.`);
      onFechar();
    } catch (error) {
      console.error(error);
      toast.error(mensagemErroApi(error, "Não foi possível trocar a categoria. Nenhuma transação mudou. Tente de novo."));
      setSalvando(false);
    }
  }

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-trocar-categoria"
      className="fixed inset-0 z-1010 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <form
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault();
          if (!salvando) void salvar();
        }}
        className="w-full max-w-md rounded-2xl bg-superficie p-6 text-sm text-texto shadow-xl"
      >
        <h2 id="titulo-trocar-categoria" className="titulo-degrade text-xl font-bold tracking-tight">
          Trocar a categoria de {quantas}
        </h2>
        <p className="mt-2 text-texto-suave">Os outros dados continuam iguais.</p>
        <label htmlFor="categoria-em-lote" className="mb-1.5 mt-4 block font-semibold text-texto-suave">
          Categoria nova
        </label>
        <select
          ref={campo}
          id="categoria-em-lote"
          value={categoriaId}
          aria-invalid={erro || undefined}
          aria-describedby={erro ? "categoria-em-lote-erro" : undefined}
          onChange={(evento) => {
            setErro(false);
            setCategoriaId(evento.target.value === "" ? "" : Number(evento.target.value));
          }}
          className="w-full rounded-xl border border-borda bg-superficie px-3.5 py-3 text-sm text-texto shadow-sm outline-none transition focus:border-tinta focus:ring-4 focus:ring-tinta/15 aria-invalid:border-despesa aria-invalid:ring-4 aria-invalid:ring-despesa/15"
        >
          <option value="">Selecione</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.descricao}
            </option>
          ))}
        </select>
        {erro && (
          <p id="categoria-em-lote-erro" className="mt-1.5 text-sm font-medium text-despesa">
            Escolha a categoria.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={fechar} disabled={salvando} className="botao-contorno alvo-toque rounded-lg border border-borda px-4 py-2 font-semibold transition hover:bg-espuma disabled:opacity-50">
            Cancelar
          </button>
          <button type="submit" disabled={salvando} className="botao-cheio alvo-toque rounded-lg bg-tinta px-4 py-2 font-semibold text-white transition hover:bg-tinta-escura disabled:opacity-50">
            {salvando ? "Salvando..." : "Trocar categoria"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
