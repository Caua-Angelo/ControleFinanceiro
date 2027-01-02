import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import dayjs from "dayjs";
import toast from "react-hot-toast";

import {
  atualizarRecorrencia,
  deletarRecorrencia,
  deletarRecorrenciaAoSair,
  listarRecorrencias,
  pausarRecorrencia,
  retomarRecorrencia,
} from "../Services/RecorrenciaService";
import type { CartaoResponse } from "../Services/CartaoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { Finalidade } from "../Types/Finalidade";
import type { RecorrenciaResponse } from "../Types/RecorrenciaResponse";
import { TipoTransacao } from "../Types/TipoTransacao";
import { classeTextoDoTipo } from "../theme/coresDoTipo";
import { VALOR_INVALIDO, lerValor } from "../Utils/lerValor";
import { formatarValor } from "../Utils/formatarValor";
import { mensagemErroApi, mensagemErroCarregar } from "../Utils/mensagemErroApi";
import { mesesFinais, nomeDoMesFinal } from "../Utils/recorrencia";
import { semEscondidos, useExclusao } from "../Utils/useExclusao";
import { useDialogo } from "../Utils/useDialogo";
import { useTelaPequena } from "../Utils/useTelaPequena";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";
import { valorParaCampo } from "../Utils/valorEmReais";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { BotoesDaJanela } from "./BotoesDaJanela";
import { Button } from "./Button";
import { CampoValor } from "./CampoValor";
import { FalhaAoCarregar } from "./FalhaAoCarregar";
import { ModalExcluir } from "./ModalExcluir";
import { Informacao } from "./Informacao";

const SITUACOES = {
  ativa: { rotulo: "Ativa", classe: "bg-receita/10 text-receita" },
  pausada: { rotulo: "Pausada", classe: "bg-aviso-fundo text-aviso" },
  encerrada: { rotulo: "Encerrada", classe: "bg-espuma text-texto-suave" },
} as const;

const NOME_DO_TIPO: Record<number, string> = {
  [TipoTransacao.Receita]: "Receita",
  [TipoTransacao.Despesa]: "Despesa",
  [TipoTransacao.Investimento]: "Investimento",
};

const FINALIDADE_DO_TIPO: Record<number, number> = {
  [TipoTransacao.Receita]: Finalidade.Receita,
  [TipoTransacao.Despesa]: Finalidade.Despesa,
  [TipoTransacao.Investimento]: Finalidade.Investimento,
};

interface ListaRecorrentesProps {
  categorias: CategoriaResponse[];
  cartoes: CartaoResponse[];
  /** Muda quando as transações são recarregadas, para a lista buscar de novo as próximas datas. */
  versao: number;
  /** Avisado depois de editar, pausar, retomar ou excluir. Recarrega as transações e muda a `versao`. */
  onAlterou: () => Promise<void>;
}

/** Recorrências da conta, sem depender do Período: situação, próxima data e ações. */
export function ListaRecorrentes({ categorias, cartoes, versao, onAlterou }: ListaRecorrentesProps) {
  const { oculto } = useValoresVisiveis();

  const celular = useTelaPequena();
  const [todas, setRecorrencias] = useState<RecorrenciaResponse[] | null>(null);
  const { escondidos, excluir: excluirComDesfazer } = useExclusao();
  const recorrencias = todas && semEscondidos(todas, escondidos);
  const [falha, setFalha] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const [processando, setProcessando] = useState<number | null>(null);
  const [excluindo, setExcluindo] = useState<RecorrenciaResponse | null>(null);
  const [emEdicao, setEmEdicao] = useState<RecorrenciaResponse | null>(null);

  useEffect(() => {
    let cancelado = false;
    listarRecorrencias()
      .then((dados) => {
        if (cancelado) return;
        setRecorrencias(dados);
        setFalha(null);
      })
      .catch((error) => {
        if (cancelado) return;
        console.error(error);
        setFalha(mensagemErroCarregar(error, "Não foi possível carregar as transações que se repetem."));
      });
    return () => {
      cancelado = true;
    };
  }, [versao, tentativa]);

  async function executar(id: number, acao: () => Promise<void>, sucesso: string, erroPadrao: string) {
    try {
      setProcessando(id);
      await acao();
      toast.success(sucesso);
      await onAlterou();
    } catch (error) {
      console.error(error);
      toast.error(mensagemErroApi(error, erroPadrao));
    } finally {
      setProcessando(null);
    }
  }

  function excluir({ id }: RecorrenciaResponse) {
    excluirComDesfazer([id], {
      texto: "Repetição excluída. As transações que já entraram continuam.",
      falha: "Não foi possível excluir a repetição. Ela voltou para a lista.",
      enviar: () => deletarRecorrencia(id),
      aoSair: () => deletarRecorrenciaAoSair(id),
      depois: onAlterou,
    });
  }

  const aviso = falha && (
    <FalhaAoCarregar
      mensagem={falha}
      onTentar={() => {
        setFalha(null);
        setTentativa((atual) => atual + 1);
      }}
      className="mb-4"
    />
  );

  if (recorrencias === null) return aviso ?? <p className="py-8 text-center text-sm text-texto-suave">Carregando...</p>;

  if (recorrencias.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-borda bg-espuma px-5 py-12 text-center">
        <p className="font-semibold text-texto-suave">Nenhuma transação se repete todo mês</p>
        <p className="mt-1 text-sm text-texto-suave">
          Para criar uma, toque em {celular ? '"+"' : '"+ Nova transação"'} e ligue "Repetir todo mês". Serve para salário, aluguel e assinaturas.
        </p>
      </div>
    );
  }

  return (
    <>
      {aviso}
      <ul className="space-y-3">
        {recorrencias.map((recorrencia) => {
          const situacao = SITUACOES[recorrencia.situacao];
          const ocupada = processando === recorrencia.id;
          const detalhes = [
            NOME_DO_TIPO[recorrencia.tipo],
            `Todo dia ${recorrencia.diaDoMes}`,
            recorrencia.situacao === "ativa" && `próxima em ${dayjs(recorrencia.proximaData).format("DD/MM/YYYY")}`,
            recorrencia.mesFinal && `até ${nomeDoMesFinal(recorrencia.mesFinal)}`,
            recorrencia.cartaoNome,
          ].filter(Boolean);

          return (
            <li
              key={recorrencia.id}
              aria-label={recorrencia.descricao}
              className="grid gap-3 rounded-xl border border-borda bg-superficie p-4 md:grid-cols-[1fr_150px_290px] md:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="min-w-0 font-semibold text-texto wrap-break-word">{recorrencia.descricao}</h3>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${situacao.classe}`}>{situacao.rotulo}</span>
                </div>
                <p className="mt-1 text-sm text-texto-suave">{detalhes.join(" · ")}</p>
              </div>

              <p className={`font-semibold ${classeTextoDoTipo(recorrencia.tipo)}`}>
                {recorrencia.tipo === TipoTransacao.Receita ? "+ " : "- "}
                {formatarValor(recorrencia.valor, { oculto })}
              </p>

              <div className="flex flex-wrap gap-2">
                <Button label="Editar" variant="acao" onClick={() => setEmEdicao(recorrencia)} disabled={ocupada} />
                {recorrencia.situacao === "ativa" && (
                  <Button
                    label="Pausar"
                    variant="acao"
                    disabled={ocupada}
                    onClick={() =>
                      executar(
                        recorrencia.id,
                        () => pausarRecorrencia(recorrencia.id),
                        "Repetição pausada. Nada entra até você retomar.",
                        "Não foi possível pausar a repetição. Tente de novo.",
                      )
                    }
                  />
                )}
                {recorrencia.situacao === "pausada" && (
                  <Button
                    label="Retomar"
                    variant="acao"
                    disabled={ocupada}
                    onClick={() =>
                      executar(
                        recorrencia.id,
                        () => retomarRecorrencia(recorrencia.id),
                        "Voltou a repetir. Os meses em que ficou pausada não entram.",
                        "Não foi possível retomar a repetição. Tente de novo.",
                      )
                    }
                  />
                )}
                <Button label="Excluir" variant="acaoPerigo" onClick={() => setExcluindo(recorrencia)} disabled={ocupada} />
              </div>
            </li>
          );
        })}
      </ul>

      {excluindo && (
        <ModalExcluir titulo={`Excluir a repetição de "${excluindo.descricao}"?`} onFechar={() => setExcluindo(null)} onConfirmar={() => excluir(excluindo)}>
          Ela não se repete mais. As transações que já entraram continuam na lista.
        </ModalExcluir>
      )}

      {emEdicao && (
        <ModalEditarRecorrencia
          recorrencia={emEdicao}
          categorias={categorias}
          cartoes={cartoes}
          onFechar={() => setEmEdicao(null)}
          onSalvou={onAlterou}
        />
      )}
    </>
  );
}

interface ModalEditarRecorrenciaProps {
  recorrencia: RecorrenciaResponse;
  categorias: CategoriaResponse[];
  cartoes: CartaoResponse[];
  onFechar: () => void;
  onSalvou: () => Promise<void>;
}

const CLASSE_CAMPO =
  `w-full rounded-xl border border-borda bg-superficie px-3.5 py-3 text-sm text-texto shadow-sm outline-none transition focus:border-tinta focus:ring-4 focus:ring-tinta/15 ${CLASSE_CAMPO_COM_ERRO}`;
const CLASSE_ROTULO = "mb-1.5 block text-sm font-semibold text-texto-suave";

function ModalEditarRecorrencia({ recorrencia, categorias, cartoes, onFechar, onSalvou }: ModalEditarRecorrenciaProps) {
  const [descricao, setDescricao] = useState(recorrencia.descricao);
  const [valor, setValor] = useState(valorParaCampo(recorrencia.valor));
  const [diaDoMes, setDiaDoMes] = useState(recorrencia.diaDoMes);
  const [categoriaId, setCategoriaId] = useState(recorrencia.categoriaId);
  const [cartaoId, setCartaoId] = useState<number | "">(recorrencia.cartaoId ?? "");
  const [mesFinal, setMesFinal] = useState(recorrencia.mesFinal ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const erros = useErrosDosCampos();
  const campos = { descricao, valor, diaDoMes, categoriaId, cartaoId, mesFinal };
  const [iniciais] = useState(campos);
  const alterado = (Object.keys(campos) as (keyof typeof campos)[]).some((campo) => campos[campo] !== iniciais[campo]);
  const { dialogo, fechar, confirmacao } = useDialogo({ onFechar, ocupado: salvando, alterado });

  const meses = mesesFinais(recorrencia.proximaData);
  // O mês final de uma recorrência encerrada já passou e não está entre os próximos.
  if (recorrencia.mesFinal && !meses.some((mes) => mes.valor === recorrencia.mesFinal)) {
    meses.unshift({ valor: recorrencia.mesFinal, rotulo: nomeDoMesFinal(recorrencia.mesFinal) });
  }

  async function salvar() {
    if (salvando) return;
    const valorNumerico = lerValor(valor);
    const comErro = erros.conferir([
      ["recorrencia-descricao", !descricao.trim() && "Escreva a descrição."],
      ["recorrencia-valor", valor === "" ? "Escreva o valor." : valorNumerico === null && VALOR_INVALIDO],
    ]);
    if (comErro || valorNumerico === null) return;

    try {
      setSalvando(true);
      setErro(null);
      await atualizarRecorrencia(recorrencia.id, {
        descricao: descricao.trim(),
        valor: valorNumerico,
        categoriaId,
        cartaoId: cartaoId === "" ? null : cartaoId,
        diaDoMes,
        mesFinal: mesFinal || null,
      });
      toast.success("Repetição salva. Vale para as próximas transações.");
      onFechar();
      await onSalvou();
    } catch (error) {
      console.error(error);
      setErro(mensagemErroApi(error, "Não foi possível salvar a repetição. Tente de novo."));
      setSalvando(false);
    }
  }

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Editar repetição"
      className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <form
        noValidate
        onChange={erros.aoMudar}
        onSubmit={(evento) => {
          evento.preventDefault();
          void salvar();
        }}
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-superficie/60 bg-superficie p-5 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          aria-label="Fechar edição"
          onClick={fechar}
          disabled={salvando}
          className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="flex items-center gap-1 text-texto-suave pr-10 mb-5">
          <h2 className="text-texto text-2xl font-bold tracking-tight">Editar repetição</h2>
          <Informacao sobre="a edição">Vale para as próximas transações. As que já entraram não mudam.</Informacao>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="recorrencia-descricao" className={CLASSE_ROTULO}>
              Descrição
            </label>
            <input id="recorrencia-descricao" {...erros.marcar("recorrencia-descricao")} className={CLASSE_CAMPO} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            {erros.mensagem("recorrencia-descricao")}
          </div>

          <div>
            <label htmlFor="recorrencia-valor" className={CLASSE_ROTULO}>
              Valor por mês
            </label>
            <CampoValor id="recorrencia-valor" {...erros.marcar("recorrencia-valor")} className={CLASSE_CAMPO} valor={valor} onMudar={setValor} />
            {erros.mensagem("recorrencia-valor")}
          </div>

          <div>
            <label htmlFor="recorrencia-dia" className={CLASSE_ROTULO}>
              Dia do mês
            </label>
            <select id="recorrencia-dia" className={CLASSE_CAMPO} value={diaDoMes} onChange={(e) => setDiaDoMes(Number(e.target.value))}>
              {Array.from({ length: 31 }, (_, i) => i + 1).map((dia) => (
                <option key={dia} value={dia}>
                  {dia}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="recorrencia-categoria" className={CLASSE_ROTULO}>
              Categoria
            </label>
            <select id="recorrencia-categoria" className={CLASSE_CAMPO} value={categoriaId} onChange={(e) => setCategoriaId(Number(e.target.value))}>
              {categorias
                .filter((categoria) => categoria.finalidade === FINALIDADE_DO_TIPO[recorrencia.tipo] || categoria.id === recorrencia.categoriaId)
                .map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.descricao}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label htmlFor="recorrencia-ate" className={CLASSE_ROTULO}>
              Repetir até (opcional)
            </label>
            <select id="recorrencia-ate" className={CLASSE_CAMPO} value={mesFinal} onChange={(e) => setMesFinal(e.target.value)}>
              <option value="">Sem data para acabar</option>
              {meses.map((mes) => (
                <option key={mes.valor} value={mes.valor}>
                  {mes.rotulo}
                </option>
              ))}
            </select>
          </div>

          {recorrencia.tipo === TipoTransacao.Despesa && (
            <div className="sm:col-span-2">
              <label htmlFor="recorrencia-cartao" className={CLASSE_ROTULO}>
                Cartão de crédito
              </label>
              <select
                id="recorrencia-cartao"
                className={CLASSE_CAMPO}
                value={cartaoId}
                onChange={(e) => setCartaoId(e.target.value === "" ? "" : Number(e.target.value))}
              >
                <option value="">Sem cartão (dinheiro, débito ou Pix)</option>
                {cartoes.map((cartao) => (
                  <option key={cartao.id} value={cartao.id}>
                    {cartao.nome}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <BotoesDaJanela onCancelar={fechar} ocupado={salvando} rotulo="Salvar" erro={erro} />
      </form>
      {confirmacao}
    </div>,
    document.body,
  );
}
