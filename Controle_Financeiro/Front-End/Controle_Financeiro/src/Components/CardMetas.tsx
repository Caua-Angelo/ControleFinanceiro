import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import toast from "react-hot-toast";

import { alterarMeta, criarMeta, excluirMeta, guardarNaMeta, listarMetas, retirarDaMeta, type Meta } from "../Services/MetaService";
import { formatarPercentual, formatarValor } from "../Utils/formatarValor";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { ordenarMetas, progressoDaMeta } from "../Utils/metas";
import { lerLimite } from "../Utils/orcamento";
import { mesesFinais, nomeDoMesFinal } from "../Utils/recorrencia";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { Button } from "./Button";
import { CardSecao } from "./CardSecao";
import { IconeBandeira } from "./IconesSecao";

const CLASSE_CAMPO =
  "w-full rounded-xl border border-borda bg-white px-3.5 py-3 text-sm text-abismo shadow-sm outline-none transition placeholder:text-texto-suave focus:border-tinta focus:ring-4 focus:ring-tinta/15";
const CLASSE_ROTULO = "mb-1.5 block text-sm font-semibold text-texto-suave";
const CLASSE_SALVAR = "rounded-xl bg-tinta px-4 py-3 text-sm font-semibold text-white transition hover:bg-tinta-escura disabled:opacity-50";

type Acao = "guardar" | "retirar";
type ModalAberto = { tipo: "nova" } | { tipo: "editar"; meta: Meta } | { tipo: Acao; meta: Meta };

const hojeTexto = () => dayjs().format("YYYY-MM-DD");

/** Metas de economia na Visão geral. São um acumulado e não seguem o Período. */
export function CardMetas() {
  const { oculto } = useValoresVisiveis();
  const [metas, setMetas] = useState<Meta[]>([]);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "falhou">("carregando");
  const [modal, setModal] = useState<ModalAberto | null>(null);

  useEffect(() => {
    let cancelado = false;
    listarMetas()
      .then((dados) => {
        if (cancelado) return;
        setMetas(dados);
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

  const fechar = () => setModal(null);

  function aoSalvar(salva: Meta) {
    setMetas((atuais) => [...atuais.filter((meta) => meta.id !== salva.id), salva]);
    fechar();
  }

  return (
    <div data-testid="card-metas">
      <CardSecao
        titulo="Metas"
        icone={<IconeBandeira />}
        acoes={estado === "pronto" && <Button label="Nova meta" variant="acao" onClick={() => setModal({ tipo: "nova" })} />}
      >
        {estado === "carregando" && <p className="text-sm text-texto-suave">Carregando metas...</p>}
        {estado === "falhou" && <p className="text-sm text-texto-suave">Não foi possível carregar as metas. Atualize a página para tentar de novo.</p>}
        {estado === "pronto" &&
          (metas.length === 0 ? (
            <p className="text-sm text-texto-suave">
              Crie uma meta para o que quer juntar, como uma viagem ou uma reserva, e acompanhe aqui quanto já guardou e quanto falta.
            </p>
          ) : (
            <ul className="space-y-5">
              {ordenarMetas(metas).map((meta) => (
                <Linha
                  key={meta.id}
                  meta={meta}
                  oculto={oculto}
                  onMover={(tipo) => setModal({ tipo, meta })}
                  onEditar={() => setModal({ tipo: "editar", meta })}
                />
              ))}
            </ul>
          ))}
      </CardSecao>

      {(modal?.tipo === "nova" || modal?.tipo === "editar") && (
        <ModalMeta
          meta={modal.tipo === "editar" ? modal.meta : null}
          onFechar={fechar}
          onSalvou={aoSalvar}
          onExcluiu={(id) => {
            setMetas((atuais) => atuais.filter((meta) => meta.id !== id));
            fechar();
          }}
        />
      )}
      {(modal?.tipo === "guardar" || modal?.tipo === "retirar") && (
        <ModalMover meta={modal.meta} acaoInicial={modal.tipo} oculto={oculto} onFechar={fechar} onSalvou={aoSalvar} />
      )}
    </div>
  );
}

interface LinhaProps {
  meta: Meta;
  oculto: boolean;
  onMover: (acao: Acao) => void;
  onEditar: () => void;
}

function Linha({ meta, oculto, onMover, onEditar }: LinhaProps) {
  const { concluida, prazoVencido, percentual, falta, porMes } = progressoDaMeta(meta, hojeTexto());
  const prazo = meta.prazo && dayjs(meta.prazo).locale("pt-br").format("MMM/YY");

  let situacao = "Sem prazo";
  if (concluida) situacao = "Concluída";
  else if (prazoVencido) situacao = `O prazo terminou em ${prazo}`;
  else if (prazo) situacao = oculto || porMes === null ? `Até ${prazo}` : `Guarde ${formatarValor(porMes)} por mês até ${prazo}`;

  return (
    <li aria-label={meta.nome}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm text-abismo">
        <span className="min-w-0 font-semibold wrap-break-word">{meta.nome}</span>
        <span className="tabular-nums">
          <strong>{formatarValor(meta.guardado, { oculto })}</strong> de {formatarValor(meta.valor, { oculto })}
        </span>
      </div>
      <div className="my-1.5 h-2.5 overflow-hidden rounded-full bg-borda/60" aria-hidden="true">
        {!oculto && (
          <div data-testid="barra-meta" className={`h-full rounded-full ${concluida ? "bg-receita" : "bg-tinta"}`} style={{ width: `${percentual}%` }} />
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="text-xs text-texto-suave">
          <p>
            {formatarPercentual(percentual, { oculto })}
            {!oculto && !concluida && ` · faltam ${formatarValor(falta)}`}
          </p>
          <p className={concluida ? "font-semibold text-receita" : prazoVencido ? "font-semibold text-amber-800" : ""}>{situacao}</p>
        </div>
        <div className="flex gap-2">
          {concluida ? (
            <Button label="Retirar" variant="acao" onClick={() => onMover("retirar")} />
          ) : (
            <Button label="Guardar" variant="acao" onClick={() => onMover("guardar")} />
          )}
          <Button label="Editar" variant="acao" onClick={onEditar} />
        </div>
      </div>
    </li>
  );
}

interface ModalMetaProps {
  /** Meta em edição ou `null` para criar. */
  meta: Meta | null;
  onFechar: () => void;
  onSalvou: (meta: Meta) => void;
  onExcluiu: (id: number) => void;
}

function ModalMeta({ meta, onFechar, onSalvou, onExcluiu }: ModalMetaProps) {
  const [nome, setNome] = useState(meta?.nome ?? "");
  const [valor, setValor] = useState(meta ? meta.valor.toFixed(2).replace(".", ",") : "");
  const [prazo, setPrazo] = useState(meta?.prazo ?? "");
  const [salvando, setSalvando] = useState(false);

  const meses = mesesFinais(hojeTexto());
  // Um prazo que já passou não está entre os próximos meses.
  if (meta?.prazo && !meses.some((mes) => mes.valor === meta.prazo)) {
    meses.unshift({ valor: meta.prazo, rotulo: nomeDoMesFinal(meta.prazo) });
  }

  async function salvar() {
    const valorNumerico = lerLimite(valor);
    if (!nome.trim()) {
      toast.error("Informe o nome da meta.");
      return;
    }
    if (valorNumerico === null) {
      toast.error("Informe um valor válido.");
      return;
    }

    const dados = { nome: nome.trim(), valor: valorNumerico, prazo: prazo || null };
    try {
      setSalvando(true);
      const salva = meta ? await alterarMeta(meta.id, dados) : await criarMeta(dados);
      toast.success(meta ? "Meta atualizada com sucesso!" : "Meta criada com sucesso!");
      onSalvou(salva);
    } catch (error) {
      console.error(error);
      toast.error(mensagemErroApi(error, "Erro ao salvar a meta."));
      setSalvando(false);
    }
  }

  async function excluir(id: number) {
    if (!window.confirm(`Excluir a meta "${nome.trim() || meta?.nome}"? As suas transações e o saldo não mudam.`)) return;
    try {
      setSalvando(true);
      await excluirMeta(id);
      toast.success("Meta excluída.");
      onExcluiu(id);
    } catch (error) {
      console.error(error);
      toast.error(mensagemErroApi(error, "Erro ao excluir a meta."));
      setSalvando(false);
    }
  }

  return (
    <Modal titulo={meta ? "Editar meta" : "Nova meta"} ocupado={salvando} onFechar={onFechar} onEnviar={salvar}>
      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="meta-nome" className={CLASSE_ROTULO}>
            Nome
          </label>
          <input
            id="meta-nome"
            className={CLASSE_CAMPO}
            placeholder="Viagem, reserva, notebook..."
            maxLength={60}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="meta-valor" className={CLASSE_ROTULO}>
            Quanto quer juntar
          </label>
          <input
            id="meta-valor"
            inputMode="decimal"
            className={CLASSE_CAMPO}
            placeholder="2.000,00"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="meta-prazo" className={CLASSE_ROTULO}>
            Até (opcional)
          </label>
          <select id="meta-prazo" className={CLASSE_CAMPO} value={prazo} onChange={(e) => setPrazo(e.target.value)}>
            <option value="">Sem prazo</option>
            {meses.map((mes) => (
              <option key={mes.valor} value={mes.valor}>
                {mes.rotulo}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between gap-3">
        {meta && <Button label="Excluir" variant="acaoPerigo" onClick={() => excluir(meta.id)} disabled={salvando} />}
        <button type="submit" disabled={salvando} className={`${CLASSE_SALVAR} ${meta ? "" : "w-full"}`}>
          {salvando ? "Salvando..." : meta ? "Salvar" : "Criar meta"}
        </button>
      </div>
    </Modal>
  );
}

interface ModalMoverProps {
  meta: Meta;
  acaoInicial: Acao;
  oculto: boolean;
  onFechar: () => void;
  onSalvou: (meta: Meta) => void;
}

function ModalMover({ meta, acaoInicial, oculto, onFechar, onSalvou }: ModalMoverProps) {
  const [acao, setAcao] = useState<Acao>(acaoInicial);
  const [valor, setValor] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    const valorNumerico = lerLimite(valor);
    if (valorNumerico === null) {
      toast.error("Informe um valor válido.");
      return;
    }

    try {
      setSalvando(true);
      const salva = await (acao === "guardar" ? guardarNaMeta : retirarDaMeta)(meta.id, valorNumerico);
      const alcancou = acao === "guardar" && progressoDaMeta(salva, hojeTexto()).concluida;
      toast.success(alcancou ? "Parabéns, você alcançou a meta!" : acao === "guardar" ? "Valor guardado na meta." : "Valor retirado da meta.");
      onSalvou(salva);
    } catch (error) {
      console.error(error);
      toast.error(mensagemErroApi(error, acao === "guardar" ? "Erro ao guardar o valor." : "Erro ao retirar o valor."));
      setSalvando(false);
    }
  }

  return (
    <Modal titulo={meta.nome} ocupado={salvando} onFechar={onFechar} onEnviar={salvar}>
      <p className="mt-1 text-sm text-texto-suave">
        {formatarValor(meta.guardado, { oculto })} guardados de {formatarValor(meta.valor, { oculto })}
      </p>
      <div role="group" aria-label="O que fazer" className="mt-4 flex rounded-xl bg-espuma p-1">
        {(["guardar", "retirar"] as const).map((opcao) => (
          <button
            key={opcao}
            type="button"
            aria-pressed={acao === opcao}
            onClick={() => setAcao(opcao)}
            className={`flex-1 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
              acao === opcao ? "bg-abismo text-white" : "text-texto-suave hover:text-abismo"
            }`}
          >
            {opcao === "guardar" ? "Guardar" : "Retirar"}
          </button>
        ))}
      </div>
      <div className="mt-4">
        <label htmlFor="meta-movimento" className={CLASSE_ROTULO}>
          Valor
        </label>
        <input
          id="meta-movimento"
          inputMode="decimal"
          className={CLASSE_CAMPO}
          placeholder="0,00"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />
        <p className="mt-2 text-xs text-texto-suave">Não cria transação e não muda o seu saldo.</p>
      </div>
      <button type="submit" disabled={salvando} className={`${CLASSE_SALVAR} mt-5 w-full`}>
        {salvando ? "Salvando..." : acao === "guardar" ? "Guardar valor" : "Retirar valor"}
      </button>
    </Modal>
  );
}

interface ModalProps {
  titulo: string;
  ocupado: boolean;
  onFechar: () => void;
  onEnviar: () => void;
  children: ReactNode;
}

function Modal({ titulo, ocupado, onFechar, onEnviar, children }: ModalProps) {
  const dialogo = useRef<HTMLDivElement>(null);

  // Com o foco dentro do modal, o Esc funciona logo ao abrir.
  useEffect(() => {
    dialogo.current?.focus();
  }, []);

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      onKeyDown={(evento) => {
        if (evento.key === "Escape" && !ocupado) onFechar();
      }}
      className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <form
        onSubmit={(evento) => {
          evento.preventDefault();
          // O Enter também envia com o botão desabilitado em alguns navegadores.
          if (!ocupado) onEnviar();
        }}
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/60 bg-white p-5 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          aria-label="Fechar"
          onClick={onFechar}
          disabled={ocupado}
          className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-abismo disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <h2 className="pr-10 text-2xl font-bold tracking-tight text-abismo wrap-break-word">{titulo}</h2>
        {children}
      </form>
    </div>,
    document.body,
  );
}
