import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import toast from "react-hot-toast";

import { consultarCategoria } from "../Services/CategoriaService";
import { definirOrcamentos, listarOrcamentos, type Orcamento } from "../Services/OrcamentoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { Finalidade } from "../Types/Finalidade";
import { formatarPercentual, formatarValor } from "../Utils/formatarValor";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { lerLimite, linhasDoOrcamento, type LinhaOrcamento } from "../Utils/orcamento";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { Button } from "./Button";
import { CardSecao } from "./CardSecao";
import { IconeAlvo } from "./IconesSecao";

const CORES = {
  folga: { barra: "bg-receita", texto: "text-texto-suave" },
  atencao: { barra: "bg-amber-500", texto: "text-amber-800" },
  passou: { barra: "bg-despesa", texto: "text-despesa" },
} as const;

interface CardOrcamentoProps {
  /** Mês do Período ("YYYY-MM") ou "todos". */
  mes: string;
  /** Despesas do mês, na mesma regra do total de Despesas. */
  despesas: Array<{ categoriaId: number; valor: number }>;
}

/** Limites por categoria na Visão geral: quanto já foi gasto no mês e quanto falta ou passou. */
export function CardOrcamento({ mes, despesas }: CardOrcamentoProps) {
  const { oculto } = useValoresVisiveis();
  const [limites, setLimites] = useState<Orcamento[]>([]);
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "falhou">("carregando");
  const [editando, setEditando] = useState(false);

  useEffect(() => {
    let cancelado = false;
    Promise.all([listarOrcamentos(), consultarCategoria()])
      .then(([limitesData, categoriasData]) => {
        if (cancelado) return;
        setLimites(limitesData);
        setCategorias(categoriasData);
        setEstado("pronto");
      })
      .catch((error) => {
        if (cancelado) return;
        console.error(error);
        setEstado("falhou");
      });
    return () => {
      cancelado = true;
    };
  }, []);

  const linhas = useMemo(() => linhasDoOrcamento(limites, categorias, despesas), [limites, categorias, despesas]);
  const todosOsMeses = mes === "todos";
  const somar = (campo: "gasto" | "limite") => formatarValor(linhas.reduce((soma, linha) => soma + linha[campo], 0), { oculto });

  const descricao = todosOsMeses ? undefined : (
    <>
      <span className="inline-block first-letter:uppercase">{dayjs(`${mes}-01`).locale("pt-br").format("MMMM [de] YYYY")}</span>
      {linhas.length > 0 && ` · ${somar("gasto")} de ${somar("limite")}`}
    </>
  );

  return (
    <div data-testid="card-orcamento">
      <CardSecao
        titulo="Orçamento"
        icone={<IconeAlvo />}
        descricao={descricao}
        // Salvar troca a lista inteira. Sem ter carregado os limites atuais, isso apagaria os que existem.
        acoes={estado === "pronto" && <Button label="Definir limites" variant="acao" onClick={() => setEditando(true)} />}
      >
        {estado === "carregando" && <p className="text-sm text-texto-suave">Carregando limites...</p>}
        {estado === "falhou" && <p className="text-sm text-texto-suave">Não foi possível carregar os limites. Atualize a página para tentar de novo.</p>}
        {estado === "pronto" &&
          (linhas.length === 0 ? (
            <p className="text-sm text-texto-suave">
              Defina quanto quer gastar por mês em cada categoria, como Mercado ou Lazer, e acompanhe aqui quanto ainda resta.
            </p>
          ) : todosOsMeses ? (
            <p className="text-sm text-texto-suave">Escolha um mês para comparar os gastos com os limites.</p>
          ) : (
            <ul className="space-y-4">
              {linhas.map((linha) => (
                <Linha key={linha.categoriaId} linha={linha} oculto={oculto} />
              ))}
            </ul>
          ))}
      </CardSecao>

      {editando && (
        <ModalLimites
          categorias={categorias}
          limites={limites}
          onFechar={() => setEditando(false)}
          onSalvou={(salvos) => {
            setLimites(salvos);
            setEditando(false);
          }}
        />
      )}
    </div>
  );
}

function Linha({ linha, oculto }: { linha: LinhaOrcamento; oculto: boolean }) {
  const cor = CORES[linha.situacao];
  const diferenca = formatarValor(Math.abs(linha.limite - linha.gasto));

  return (
    <li aria-label={linha.descricao}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm text-abismo">
        <span className="min-w-0 font-semibold wrap-break-word">{linha.descricao}</span>
        <span className="tabular-nums">
          <strong>{formatarValor(linha.gasto, { oculto })}</strong> de {formatarValor(linha.limite, { oculto })}
        </span>
      </div>
      <div className="my-1.5 h-2.5 overflow-hidden rounded-full bg-borda/60" aria-hidden="true">
        {!oculto && (
          <div
            data-testid="barra-orcamento"
            className={`h-full rounded-full ${cor.barra}`}
            style={{ width: `${Math.min((linha.gasto / linha.limite) * 100, 100)}%` }}
          />
        )}
      </div>
      <div className="flex justify-between gap-4 text-xs text-texto-suave">
        <span>{formatarPercentual(linha.percentual, { oculto })}</span>
        {!oculto && (
          <span className={cor.texto}>
            {linha.situacao === "passou" ? "Passou" : "Restam"} {diferenca}
          </span>
        )}
      </div>
    </li>
  );
}

interface ModalLimitesProps {
  categorias: CategoriaResponse[];
  limites: Orcamento[];
  onFechar: () => void;
  onSalvou: (limites: Orcamento[]) => void;
}

function ModalLimites({ categorias, limites, onFechar, onSalvou }: ModalLimitesProps) {
  const dialogo = useRef<HTMLDivElement>(null);
  const [salvando, setSalvando] = useState(false);
  const [valores, setValores] = useState<Record<number, string>>(() =>
    Object.fromEntries(limites.map((l) => [l.categoriaId, l.valor.toFixed(2).replace(".", ",")])),
  );

  const deDespesa = categorias
    .filter((categoria) => categoria.finalidade === Finalidade.Despesa)
    .sort((a, b) => a.descricao.localeCompare(b.descricao, "pt-BR"));

  // Com o foco dentro do modal, o Esc funciona logo ao abrir.
  useEffect(() => {
    dialogo.current?.focus();
  }, []);

  async function salvar() {
    const novos: Orcamento[] = [];
    for (const { id, descricao } of deDespesa) {
      const texto = valores[id]?.trim();
      if (!texto) continue;
      const valor = lerLimite(texto);
      if (valor === null) {
        toast.error(`Informe um valor válido para "${descricao}" ou deixe vazio.`);
        return;
      }
      novos.push({ categoriaId: id, valor });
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
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col rounded-2xl border border-white/60 bg-white p-5 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          aria-label="Fechar limites"
          onClick={onFechar}
          disabled={salvando}
          className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-abismo disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <h2 className="pr-10 text-2xl font-bold tracking-tight text-abismo">Limites por mês</h2>
        <p className="mb-4 mt-1 text-sm text-texto-suave">Valem para todos os meses. Deixe vazio para não ter limite.</p>

        {deDespesa.length === 0 ? (
          <p className="py-6 text-center text-sm text-texto-suave">Crie primeiro uma categoria de despesa, na tela Categorias.</p>
        ) : (
          <>
            <div className="-mx-1 min-h-0 flex-1 space-y-2 overflow-y-auto px-1 py-1">
              {deDespesa.map((categoria) => (
                <label key={categoria.id} className="flex items-center justify-between gap-4">
                  <span className="min-w-0 text-sm font-semibold text-abismo wrap-break-word">{categoria.descricao}</span>
                  <input
                    inputMode="decimal"
                    placeholder="Sem limite"
                    value={valores[categoria.id] ?? ""}
                    onChange={(e) => setValores((atuais) => ({ ...atuais, [categoria.id]: e.target.value }))}
                    className="w-36 shrink-0 rounded-xl border border-borda bg-white px-3.5 py-2.5 text-sm text-abismo shadow-sm outline-none transition placeholder:text-texto-suave focus:border-tinta focus:ring-4 focus:ring-tinta/15 sm:w-44"
                  />
                </label>
              ))}
            </div>
            <button
              type="submit"
              disabled={salvando}
              className="mt-5 rounded-xl bg-tinta px-4 py-3 text-sm font-semibold text-white transition hover:bg-tinta-escura disabled:opacity-50"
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
