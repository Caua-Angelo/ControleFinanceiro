import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import toast from "react-hot-toast";

import { alterarMeta, criarMeta, excluirMeta, excluirMetaAoSair, listarMetas, type Meta } from "../Services/MetaService";
import { horaDosDados } from "../Services/respostasRecentes";
import { formatarPercentual, formatarValor } from "../Utils/formatarValor";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { calcularMetas, opcoesDeOrdem, progressoDaMeta, separarMetas, type MetaCalculada, type SobraDoCard } from "../Utils/metas";
import { VALOR_INVALIDO, lerValor } from "../Utils/lerValor";
import { contaAberta } from "../Utils/token";
import { guardarUltimosDados, lerUltimosDados } from "../Utils/ultimosDados";
import { mesesFinais, nomeDoMesFinal } from "../Utils/recorrencia";
import { semEscondidos, useExclusao } from "../Utils/useExclusao";
import { useDialogo } from "../Utils/useDialogo";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";
import { valorParaCampo } from "../Utils/valorEmReais";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { useCores } from "../theme/useCores";

import { BotoesDaJanela } from "./BotoesDaJanela";
import { Button } from "./Button";
import { CampoValor } from "./CampoValor";
import { FalhaAoCarregar } from "./FalhaAoCarregar";
import { ModalExcluir } from "./ModalExcluir";
import { CardSecao } from "./CardSecao";
import SloshGauge from "./reactBits/SloshGauge";
import { Informacao } from "./Informacao";
import { simboloDaMoeda } from "../Utils/moeda";

const CLASSE_CAMPO = `w-full rounded-xl border border-borda bg-superficie px-3.5 py-3 text-sm text-texto shadow-sm outline-none transition placeholder:text-texto-suave focus:border-tinta focus:ring-4 focus:ring-tinta/15 ${CLASSE_CAMPO_COM_ERRO}`;
const CLASSE_ROTULO = "mb-1.5 block text-sm font-semibold text-texto-suave";

const hojeTexto = () => dayjs().format("YYYY-MM-DD");
const nomeDoMes = (somar: number) => dayjs().startOf("month").add(somar, "month").locale("pt-br").format("MMMM");

interface CardMetasProps {
  /** Saldo final de um mês ("YYYY-MM"), sem os filtros da tela. */
  sobraDe: (mes: string) => number;
  /** Falso se algum lançamento não carregou: a conta sairia errada. Nulo até haver lançamentos na tela. */
  dadosCompletos: boolean | null;
  /** Busca os lançamentos de novo, quando foram eles que falharam. */
  onTentarDeNovo?: () => void | Promise<void>;
}

/** Metas de economia na Visão geral, que avançam com a sobra de cada mês. Não seguem o Período. */
export function CardMetas({ sobraDe, dadosCompletos, onTentarDeNovo }: CardMetasProps) {
  const { oculto } = useValoresVisiveis();
  const [copia] = useState(() => lerUltimosDados("metas"));
  const [todas, setMetas] = useState<Meta[]>(copia?.metas ?? []);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "falhou">(copia ? "pronto" : "carregando");
  const { escondidos, excluir: excluirComDesfazer } = useExclusao();
  const metas = useMemo(() => semEscondidos(todas, escondidos), [todas, escondidos]);
  // A busca falhou, mas as metas de antes continuam na tela.
  const [antigas, setAntigas] = useState(false);
  const [versao, setVersao] = useState(0);
  // `null` fecha o modal; "nova" abre o de criar.
  const [modal, setModal] = useState<MetaCalculada | "nova" | null>(null);

  // Lê de novo depois de cada mudança, porque uma meta pode mudar a ordem das outras.
  useEffect(() => {
    let cancelado = false;
    const conta = contaAberta();
    listarMetas()
      .then((dados) => {
        if (cancelado) return;
        setMetas(dados);
        setEstado("pronto");
        setAntigas(false);
        guardarUltimosDados("metas", { metas: dados }, conta, horaDosDados(dados));
      })
      .catch((error) => {
        if (cancelado) return;
        console.error(error);
        if (copia) setAntigas(true);
        else setEstado("falhou");
      });
    return () => {
      cancelado = true;
    };
  }, [versao, copia]);

  const calculo = useMemo(() => calcularMetas(metas, sobraDe, dayjs().format("YYYY-MM")), [metas, sobraDe]);
  const { abertas, concluidas } = separarMetas(calculo.metas);
  const carregando = estado === "carregando" || (estado === "pronto" && dadosCompletos === null);
  const falhou = estado === "falhou" || dadosCompletos === false;
  const pronto = !carregando && !falhou;

  const buscarDeNovo = () => setVersao((atual) => atual + 1);

  function aoMudar() {
    setModal(null);
    buscarDeNovo();
  }

  function excluir(id: number) {
    setModal(null);
    excluirComDesfazer([id], {
      texto: "Meta excluída.",
      falha: "Não foi possível excluir a meta. Ela voltou para a lista.",
      enviar: () => excluirMeta(id),
      aoSair: () => excluirMetaAoSair(id),
      depois: buscarDeNovo,
    });
  }

  function tentarDeNovo() {
    if (estado === "falhou") {
      setEstado("carregando");
      buscarDeNovo();
    }
    if (dadosCompletos === false) return onTentarDeNovo?.();
  }

  return (
    <div data-testid="card-metas">
      <CardSecao
        titulo="Metas"
        menor
        acoes={pronto && <Button label="Nova meta" variant="acaoSuave" onClick={() => setModal("nova")} />}
      >
        {falhou ? (
          <FalhaAoCarregar
            mensagem={estado === "falhou" ? "Não foi possível carregar as metas." : "Não foi possível calcular as metas, porque faltam transações."}
            onTentar={tentarDeNovo}
          />
        ) : (
          carregando && <p className="text-sm text-texto-suave">Carregando metas...</p>
        )}
        {pronto && antigas && <FalhaAoCarregar mensagem="Não foi possível atualizar as metas. Elas podem ter mudado." onTentar={buscarDeNovo} className="mb-4" />}
        {pronto &&
          (metas.length === 0 ? (
            <p className="text-sm text-texto-suave">
              Crie uma meta para o que quer juntar, como uma viagem ou uma reserva. O que sobrar em cada mês entra nela sozinho.
            </p>
          ) : (
            <>
              {!oculto && <Sobra {...calculo.sobra} />}
              <ul className="space-y-5">
                {[...abertas, ...concluidas].map((meta, indice) => (
                  <Linha
                    key={meta.id}
                    meta={meta}
                    posicao={abertas.length > 1 && indice < abertas.length ? indice + 1 : null}
                    oculto={oculto}
                    onEditar={() => setModal(meta)}
                  />
                ))}
              </ul>
            </>
          ))}
      </CardSecao>

      {modal && <ModalMeta meta={modal === "nova" ? null : modal} metas={calculo.metas} onFechar={() => setModal(null)} onMudou={aoMudar} onExcluir={excluir} />}
    </div>
  );
}

function Sobra({ mesPassado, mesAtual }: SobraDoCard) {
  return (
    <div data-testid="sobra-das-metas" className="mb-7 text-xs leading-relaxed text-texto-suave">
      {mesPassado !== null && (
        <p>
          {mesPassado < 0 ? "Faltou" : "Sobrou"} em {nomeDoMes(-1)}: <strong className="font-semibold">{formatarValor(Math.abs(mesPassado))}</strong>
        </p>
      )}
      <div className="flex items-center gap-1">
        <p>
          {mesAtual < 0 ? "Faltou" : "Sobrou"} em {nomeDoMes(0)} até agora: <strong className="font-semibold">{formatarValor(Math.abs(mesAtual))}</strong>
        </p>
        <Informacao sobre="o que entra nas metas">{mesAtual < 0 ? "Sai das" : "Entra nas"} metas quando o mês acabar.</Informacao>
      </div>
    </div>
  );
}

interface LinhaProps {
  meta: MetaCalculada;
  /** Lugar na ordem; `null` quando não há outra meta aberta para comparar. */
  posicao: number | null;
  oculto: boolean;
  onEditar: () => void;
}

function Linha({ meta, posicao, oculto, onEditar }: LinhaProps) {
  const { cores } = useCores();
  const { concluida, prazoVencido, percentual, falta, porMes } = progressoDaMeta(meta, hojeTexto());
  const prazo = meta.prazo && dayjs(meta.prazo).locale("pt-br").format("MMM/YY");
  const percentualPrevisto = Math.min((Math.max(meta.previsto, 0) * 100) / meta.valor, 100 - percentual);

  let situacao = "Sem prazo";
  if (concluida) situacao = "Concluída";
  else if (prazoVencido) situacao = `O prazo terminou em ${prazo}`;
  else if (prazo) situacao = oculto || porMes === null ? `Até ${prazo}` : `Guarde ${formatarValor(porMes)} por mês até ${prazo}`;

  return (
    <li aria-label={meta.nome} className="flex items-center gap-4">
      {!oculto && (
        // O percentual também está escrito ao lado; o tanque é só visual.
        <div aria-hidden="true" data-testid="tanque-da-meta" className="shrink-0">
          <SloshGauge value={percentual} liquidColor={cores.tinta} glassColor={cores.espuma} width={72} height={104} radius={16} viscosity={0.2} splash={0.5} className="[&>span>span:last-child]:text-[11px]! [&>span>span:last-child]:opacity-100!" />
        </div>
      )}
      <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm text-texto">
        <span className="min-w-0 font-semibold wrap-break-word">
          {posicao !== null && `${posicao}º `}
          {meta.nome}
        </span>
        <span className="tabular-nums">
          <strong>{formatarValor(meta.guardado, { oculto })}</strong> de {formatarValor(meta.valor, { oculto })}
        </span>
      </div>
      <div className="my-1.5 flex h-3 overflow-hidden rounded-full bg-trilho" aria-hidden="true">
        {!oculto && (
          <>
            <div data-testid="barra-meta" className={`h-full ${concluida ? "bg-barra-receita" : "bg-barra-tinta"}`} style={{ width: `${percentual}%` }} />
            {percentualPrevisto > 0 && <div data-testid="barra-prevista" className="h-full bg-barra-prevista" style={{ width: `${percentualPrevisto}%` }} />}
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="text-xs text-texto-suave">
          <p>
            {formatarPercentual(percentual, { oculto })}
            {!oculto && !concluida && ` · faltam ${formatarValor(falta)}`}
          </p>
          <p className={concluida ? "font-semibold text-receita" : prazoVencido ? "font-semibold text-aviso" : ""}>{situacao}</p>
          {!oculto && meta.previsto !== 0 && (
            <p className={`font-semibold ${meta.previsto > 0 ? "text-receita" : "text-despesa"}`}>
              {meta.previsto > 0 ? "+" : "−"} {formatarValor(Math.abs(meta.previsto))} se {nomeDoMes(0)} terminar assim
            </p>
          )}
        </div>
        <Button label="Editar" variant="acaoSuave" onClick={onEditar} />
      </div>
      </div>
    </li>
  );
}

interface ModalMetaProps {
  /** Meta em edição ou `null` para criar. */
  meta: MetaCalculada | null;
  /** Todas as metas, para escolher a ordem. */
  metas: MetaCalculada[];
  onFechar: () => void;
  onMudou: () => void;
  onExcluir: (id: number) => void;
}

const emTexto = valorParaCampo;

function ModalMeta({ meta, metas, onFechar, onMudou, onExcluir }: ModalMetaProps) {
  const [nome, setNome] = useState(meta?.nome ?? "");
  const [valor, setValor] = useState(meta ? emTexto(meta.valor) : "");
  const [prazo, setPrazo] = useState(meta?.prazo ?? "");
  const [guardado, setGuardado] = useState(meta?.inicial ? emTexto(meta.inicial) : "");
  const { abertas } = separarMetas(metas);
  const lugarAtual = meta ? abertas.indexOf(meta) : abertas.length;
  // Uma meta concluída não recebe mais nada, então não tem lugar na ordem.
  const ordens = lugarAtual < 0 ? [] : opcoesDeOrdem(metas, meta?.id ?? null);
  const [lugar, setLugar] = useState(lugarAtual);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const erros = useErrosDosCampos();
  const campos = { nome, valor, prazo, guardado, lugar };
  const [iniciais] = useState(campos);
  const alterado = (Object.keys(campos) as (keyof typeof campos)[]).some((campo) => campos[campo] !== iniciais[campo]);

  const meses = mesesFinais(hojeTexto());
  // Um prazo que já passou não está entre os próximos meses.
  if (meta?.prazo && !meses.some((mes) => mes.valor === meta.prazo)) {
    meses.unshift({ valor: meta.prazo, rotulo: nomeDoMesFinal(meta.prazo) });
  }

  async function salvar() {
    const valorNumerico = lerValor(valor);
    const semGuardado = /^[0.,\s]*$/.test(guardado);
    const guardadoNumerico = semGuardado ? 0 : lerValor(guardado);
    const comErro = erros.conferir([
      ["meta-nome", !nome.trim() && "Escreva o nome da meta."],
      ["meta-valor", valor === "" ? "Escreva quanto quer juntar." : valorNumerico === null && VALOR_INVALIDO],
      ["meta-guardado", guardadoNumerico === null && VALOR_INVALIDO],
    ]);
    if (comErro || valorNumerico === null || guardadoNumerico === null) return;

    const dados = {
      nome: nome.trim(),
      valor: valorNumerico,
      prazo: prazo || null,
      guardado: guardadoNumerico,
      ...(lugar !== lugarAtual && { posicao: ordens[lugar].posicao }),
    };
    try {
      setSalvando(true);
      setErro(null);
      await (meta ? alterarMeta(meta.id, dados) : criarMeta(dados));
      toast.success(meta ? "Meta salva." : "Meta criada.");
      onMudou();
    } catch (error) {
      console.error(error);
      setErro(mensagemErroApi(error, "Não foi possível salvar a meta. Tente de novo."));
      setSalvando(false);
    }
  }

  return (
    <Modal titulo={meta ? "Editar meta" : "Nova meta"} ocupado={salvando || confirmando} alterado={alterado} onFechar={onFechar} onEnviar={salvar} onMudar={erros.aoMudar}>
      {(fechar) => (
      <>
      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="meta-nome" className={CLASSE_ROTULO}>
            Nome
          </label>
          <input
            id="meta-nome"
            {...erros.marcar("meta-nome")}
            className={CLASSE_CAMPO}
            placeholder="Viagem, reserva, notebook..."
            maxLength={60}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
          {erros.mensagem("meta-nome")}
        </div>
        <div>
          <div className="flex items-baseline gap-1 text-texto-suave">
            <label htmlFor="meta-valor" className={CLASSE_ROTULO}>
              Quanto quer juntar
            </label>
            <Informacao sobre="como a meta avança">Você não precisa adicionar nada: o que sobrar em cada mês entra na meta quando ele fechar. Se faltar dinheiro no mês, o valor sai da meta.</Informacao>
          </div>
          <CampoValor id="meta-valor" {...erros.marcar("meta-valor")} className={CLASSE_CAMPO} placeholder={`${simboloDaMoeda()} 2.000,00`} valor={valor} onMudar={setValor} />
          {erros.mensagem("meta-valor")}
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
        <div>
          <label htmlFor="meta-guardado" className={CLASSE_ROTULO}>
            Quanto você já tem guardado (opcional)
          </label>
          <CampoValor id="meta-guardado" {...erros.marcar("meta-guardado")} className={CLASSE_CAMPO} valor={guardado} onMudar={setGuardado} />
          {erros.mensagem("meta-guardado")}
        </div>
        {ordens.length > 0 && (
          <div>
            <label htmlFor="meta-ordem" className={CLASSE_ROTULO}>
              Qual meta recebe a sobra primeiro
            </label>
            <select id="meta-ordem" className={CLASSE_CAMPO} value={lugar} onChange={(e) => setLugar(Number(e.target.value))}>
              {ordens.map((ordem, indice) => (
                <option key={ordem.posicao} value={indice}>
                  {ordem.rotulo}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      <BotoesDaJanela
        onCancelar={fechar}
        ocupado={salvando}
        rotulo={meta ? "Salvar" : "Criar meta"}
        erro={erro}
        inicio={meta && <Button label="Excluir" variant="acaoPerigo" onClick={() => setConfirmando(true)} disabled={salvando} />}
      />
      {meta && confirmando && (
        <ModalExcluir titulo={`Excluir a meta "${nome.trim() || meta.nome}"?`} onFechar={() => setConfirmando(false)} onConfirmar={() => onExcluir(meta.id)}>
          A sobra que estava nela passa para as outras metas. As suas transações e o saldo não mudam.
        </ModalExcluir>
      )}
      </>
      )}
    </Modal>
  );
}

interface ModalProps {
  titulo: string;
  ocupado: boolean;
  /** Com algo mudado e não salvo, fechar pergunta antes. */
  alterado: boolean;
  onFechar: () => void;
  onEnviar: () => void;
  /** Recebe cada mudança dos campos, para limpar o erro do campo. */
  onMudar: (evento: FormEvent<HTMLElement>) => void;
  /** Os campos e os botões, que recebem o `fechar` para o Cancelar (ele pergunta antes de descartar). */
  children: (fechar: () => void) => ReactNode;
}

function Modal({ titulo, ocupado, alterado, onFechar, onEnviar, onMudar, children }: ModalProps) {
  const { dialogo, fechar, confirmacao } = useDialogo({ onFechar, ocupado, alterado });

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <form
        noValidate
        onChange={onMudar}
        onSubmit={(evento) => {
          evento.preventDefault();
          // O Enter também envia com o botão desabilitado em alguns navegadores.
          if (!ocupado) onEnviar();
        }}
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-superficie/60 bg-superficie p-5 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          aria-label="Fechar"
          onClick={fechar}
          disabled={ocupado}
          className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <h2 className="text-texto pr-10 text-2xl font-bold tracking-tight wrap-break-word">{titulo}</h2>
        {children(fechar)}
      </form>
      {confirmacao}
    </div>,
    document.body,
  );
}
