import { Fragment, useMemo, useState } from "react";

import toast from "react-hot-toast";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";


import {
  deletarCompraParcelada,
  marcarParcelaComoPaga,
  reabrirParcela,
} from "../Services/CompraParceladaService";

import type { CartaoResponse } from "../Services/CartaoService";

import type { CategoriaResponse } from "../Types/CategoriaResponse";

import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import { classeTextoDoTipo, grupoDoLancamento } from "../theme/coresDoTipo";
import { criarBusca } from "../Utils/busca";
import { formatarValor as formatarMoedaComum } from "../Utils/formatarValor";
import { valorEmAberto } from "../Utils/parcelas";
import { comprasDasFaturas, faturasPagas } from "../Utils/fatura";
import type { PagamentoFaturaResponse } from "../Services/PagamentoFaturaService";
import { ordenarLancamentos, ORDENS, usePreferenciaDaLista, type OrdemDaLista } from "../Utils/ordemDaLista";
import { useTelaPequena } from "../Utils/useTelaPequena";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { valorDaDespesa, valorNaLista, valorNosTotais } from "../Utils/valorNosTotais";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import type { TipoLancamento } from "../Types/TipoLancamento";

import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";

import { BotaoSegurar } from "./BotaoSegurar";
import { Button, CLASSE_ACAO } from "./Button";
import { CardSecao } from "./CardSecao";
import { ComprasParceladas } from "./ComprasParceladas";
import { EtiquetaPrevisto } from "./EtiquetaPrevisto";
import { ListaRecorrentes } from "./ListaRecorrentes";
import { ModalEditarLancamento, type LancamentoEmEdicao } from "./ModalEditarLancamento";
import { ModalExcluir } from "./ModalExcluir";
import { ModalImportar } from "./ModalImportar";
import { ModalNovaTransacao, type ModeloDeTransacao } from "./ModalNovaTransacao";
import { ICONES } from "./iconesAcao";
import { Paginacao } from "./Paginacao";
import { BarraDaSelecao } from "./SelecaoDeTransacoes";
import { IconeLista } from "./IconesSecao";

import filtro from "../assets/filtro.png";

type TransacaoComCartao = TransacaoResponse & {
  cartaoId?: number | null;

  cartao?: { id: number; nome: string } | null;
};

interface GestaoTransacoesProps {
  /** Mês do Período do Resumo ("YYYY-MM") ou "todos". */
  mes: string;
  /** Tipo escolhido na barra do Resumo (1 receita, 2 despesa, 3 investimento) ou "todos". */
  tipo: number | "todos";
  /** Seletor Todas / À vista / Parceladas / Recorrentes, guardado na URL pelo Resumo. */
  lista: TipoLancamento;
  onLista: (lista: TipoLancamento) => void;
  /** Dados da página, os mesmos dos totais das outras abas. */
  transacoes: TransacaoResponse[];
  comprasParceladas: CompraParceladaResponse[];
  cartoes: CartaoResponse[];
  categorias: CategoriaResponse[];
  /** Ainda não há nada para mostrar. */
  carregando: boolean;
  /** 0 até a primeira resposta; muda a cada busca. Listar as transações é o que lança as recorrentes vencidas, então a lista de recorrentes vem depois. */
  versao: number;
  /** Chamado depois de criar, editar, excluir ou pagar parcela. Busca os dados de novo; a promessa termina com a lista já atualizada. */
  onAlterou: () => Promise<void>;
  /** Tira as transações da lista na hora, com "Desfazer"; a exclusão vai para a API quando o prazo acaba. */
  onExcluir: (ids: number[]) => void;
  /** Pagamentos de fatura: as parcelas de uma fatura toda paga aparecem pagas no carnê. */
  pagamentosFatura?: PagamentoFaturaResponse[];
}

const SEM_PAGAMENTOS: PagamentoFaturaResponse[] = [];

const COLUNAS_DA_LISTA = "grid-cols-[2fr_1fr_1fr_1fr_1fr_290px] gap-3";

/** "15 transações e 3 parceladas": as mesmas contas do rodapé de cada lista. */
function contarLancamentos(transacoes: number, parceladas: number) {
  const partes = [
    transacoes > 0 && `${transacoes} ${transacoes === 1 ? "transação" : "transações"}`,
    parceladas > 0 && `${parceladas} ${parceladas === 1 ? "parcelada" : "parceladas"}`,
  ].filter(Boolean);
  return partes.join(" e ") || "Nenhuma transação";
}

function EtiquetaDevolucao() {
  return <span className="ml-2 inline-block rounded-full align-middle bg-receita/10 px-2.5 py-0.5 text-xs font-semibold text-receita">Devolução</span>;
}

/** Os dados de uma transação para abrir a nova transação com eles ("Duplicar" e "Registrar devolução"). */
function modeloDaTransacao(t: TransacaoResponse): ModeloDeTransacao {
  const comCartao = t as TransacaoComCartao;
  return { descricao: t.descricao, valor: t.valor, tipo: t.tipo, categoriaId: t.categoriaId, cartaoId: comCartao.cartaoId ?? comCartao.cartao?.id, quantidade: t.quantidade };
}

function EtiquetaRecorrente() {
  return <span className="ml-2 inline-block rounded-full align-middle bg-tinta/10 px-2.5 py-0.5 text-xs font-semibold text-tinta">Todo mês</span>;
}

/** Tela única de transações (aba Transações do Resumo): lista do mês com filtros, cadastro em modal, edição, exclusão e parcelas. */
export function GestaoTransacoes({
  mes,
  tipo: tipoDaBarra,
  lista: tipoLancamento,
  onLista: setTipoLancamento,
  transacoes,
  comprasParceladas,
  cartoes,
  categorias,
  carregando,
  versao,
  onAlterou,
  onExcluir,
  pagamentosFatura = SEM_PAGAMENTOS,
}: GestaoTransacoesProps) {
  const { oculto } = useValoresVisiveis();
  const pagas = useMemo(
    () => (pagamentosFatura.length === 0 ? new Set<string>() : faturasPagas(comprasDasFaturas(transacoes, comprasParceladas, cartoes), pagamentosFatura)),
    [transacoes, comprasParceladas, cartoes, pagamentosFatura],
  );
  const hoje = dayjs().format("YYYY-MM-DD");
  const [filtroDescricao, setFiltroDescricao] = useState("");
  const [buscaSoNoMes, setBuscaSoNoMes] = useState(false);
  const buscando = filtroDescricao.trim() !== "";
  // A busca procura em todos os meses, a não ser que a pessoa peça só o mês do Período.
  const mesDaLista = buscando && !buscaSoNoMes ? "todos" : mes;

  // O tipo vem do filtro "Todos os tipos" da barra do Resumo.
  const filtroTipo: number | "" = tipoDaBarra === "todos" ? "" : tipoDaBarra;

  const [filtroCategoriaId, setFiltroCategoriaId] = useState<number | "">("");

  // No celular, só a busca fica à vista; os outros filtros abrem no botão ao lado.
  const celular = useTelaPequena();
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  const [cadastroAberto, setCadastroAberto] = useState(false);
  // Transação copiada pelo "Duplicar". Nula no "+ Nova transação".
  const [modelo, setModelo] = useState<ModeloDeTransacao | null>(null);

  const duplicar = (t: TransacaoResponse) => {
    setModelo({ ...modeloDaTransacao(t), devolucao: t.devolucao });
    setCadastroAberto(true);
  };

  const botaoDuplicar = (t: TransacaoResponse) => (
    <button type="button" onClick={() => duplicar(t)} aria-label={`Duplicar "${t.descricao}"`} title="Duplicar" className={CLASSE_ACAO.replace("px-3", "w-9 shrink-0")}>
      {ICONES.duplicar}
    </button>
  );

  // Abre a nova transação com a devolução marcada e os dados da despesa, na data de hoje.
  const registrarDevolucao = (t: TransacaoResponse) => {
    setModelo({ ...modeloDaTransacao(t), devolucao: true });
    setCadastroAberto(true);
  };

  // Só em despesa que não é ela mesma uma devolução.
  const botaoDevolucao = (t: TransacaoResponse) =>
    t.tipo === TipoTransacao.Despesa && t.finalidadeCategoria !== Finalidade.Investimento && !t.devolucao ? (
      <button
        type="button"
        onClick={() => registrarDevolucao(t)}
        aria-label={`Registrar devolução de "${t.descricao}"`}
        title="Registrar devolução"
        className={CLASSE_ACAO.replace("px-3", "w-9 shrink-0").replace("border-tinta", "border-receita").replace("text-tinta", "text-receita").replace("hover:bg-tinta/5", "hover:bg-receita/10")}
      >
        {ICONES.devolucao}
      </button>
    ) : null;
  const [importacaoAberta, setImportacaoAberta] = useState(false);

  const verRecorrentes = tipoLancamento === "recorrentes";

  const [ordem, setOrdem] = usePreferenciaDaLista("ordem");
  const [porPagina, setPorPagina] = usePreferenciaDaLista("porPagina");

  const [paginaTransacoesEscolhida, setPaginaTransacoes] = useState(1);
  const [paginaParceladasEscolhida, setPaginaParceladas] = useState(1);

  // Trocar qualquer filtro volta para a primeira página. Ajustar durante a renderização evita um efeito só para isso.
  const filtros = JSON.stringify([filtroDescricao, filtroTipo, filtroCategoriaId, tipoLancamento, mesDaLista, ordem, porPagina]);
  const [filtrosAnteriores, setFiltrosAnteriores] = useState(filtros);
  // Marcar várias: mudar um filtro limpa a seleção, para nada ficar marcado fora da vista.
  const [selecionando, setSelecionando] = useState(false);
  const [selecionadas, setSelecionadas] = useState<ReadonlySet<number>>(() => new Set());
  const sairDaSelecao = () => {
    setSelecionando(false);
    setSelecionadas(new Set());
  };
  const alternarSelecao = (id: number) => {
    const novas = new Set(selecionadas);
    if (novas.has(id)) novas.delete(id);
    else novas.add(id);
    setSelecionadas(novas);
  };

  if (filtros !== filtrosAnteriores) {
    setFiltrosAnteriores(filtros);
    setPaginaTransacoes(1);
    setPaginaParceladas(1);
    setSelecionadas(new Set());
  }

  const [parcelasProcessando, setParcelasProcessando] = useState<number[]>([]);

  const [emEdicao, setEmEdicao] = useState<LancamentoEmEdicao | null>(null);

  const [compraExcluindo, setCompraExcluindo] = useState<CompraParceladaResponse | null>(null);

  const [deletingCompraId, setDeletingCompraId] = useState<number | null>(null);

  // Despesa antiga com categoria de investimento aparece como Investimento, como nos totais do Resumo.
  function obterDescricaoTipo(t: TransacaoResponse) {
    if (t.devolucao) return "Devolução";
    const rotulos = { receita: "Receita", despesa: "Despesa", investimento: "Investimento" } as const;
    return rotulos[grupoDoLancamento(t.tipo, t.finalidadeCategoria)];
  }

  const classeCampo =
    "w-full rounded-xl border border-borda bg-superficie px-3.5 py-3 text-sm text-texto shadow-sm outline-none transition placeholder:text-texto-suave hover:border-borda focus:border-tinta focus:ring-4 focus:ring-tinta/15 disabled:cursor-not-allowed disabled:bg-espuma disabled:text-texto-suave";

  async function excluirCompraParcelada(compra: CompraParceladaResponse) {
    try {
      setDeletingCompraId(compra.id);

      await deletarCompraParcelada(compra.id);

      await onAlterou();

      toast.success("Compra parcelada excluída.");

    } catch (error) {
      console.error(error);

      toast.error(mensagemErroApi(error, "Não foi possível excluir a compra parcelada. Tente de novo."));
    } finally {
      setDeletingCompraId(null);
    }
  }

  async function alternarPagamento(parcelaId: number, paga: boolean) {
    try {
      setParcelasProcessando((prev) => [...prev, parcelaId]);

      if (paga) {
        await reabrirParcela(parcelaId);
      } else {
        await marcarParcelaComoPaga(parcelaId);
      }

      await onAlterou();

      toast.success(paga ? "Pagamento desfeito." : "Parcela marcada como paga.");

    } catch (error) {
      console.error(error);

      toast.error(mensagemErroApi(error, "Não foi possível atualizar a parcela. Tente de novo."));
    } finally {
      setParcelasProcessando((prev) => prev.filter((id) => id !== parcelaId));
    }
  }

  // A lista e as compras parceladas respeitam o olhinho.
  function formatarValor(valor: number, entra: boolean) {
    const sinal = entra && valor >= 0 ? "+ " : "- ";
    return sinal + formatarMoedaComum(Math.abs(valor), { oculto });
  }

  // Venda com custo calculado mostra o lucro, ou o prejuízo em vermelho; o valor vendido vai embaixo.
  // A devolução é dinheiro que entra: verde e com "+".
  function valorDaLinha(t: TransacaoResponse) {
    const valor = valorNaLista(t);
    const classe = t.devolucao ? "text-receita" : valor < 0 ? "text-despesa" : classeTextoDoTipo(t.tipo, t.finalidadeCategoria);
    return <span className={`font-semibold ${classe}`}>{formatarValor(valor, t.tipo === TipoTransacao.Receita || Boolean(t.devolucao))}</span>;
  }

  function vendidoPor(t: TransacaoResponse) {
    if (t.custoDaVenda == null) return null;
    return `${valorNaLista(t) < 0 ? "Prejuízo" : "Lucro"} da venda de ${formatarMoedaComum(t.valor, { oculto })}`;
  }

  function formatarData(dataISO: string) {
    const [ano, mes, dia] = dataISO.split("T")[0].split("-");

    return `${dia}/${mes}/${ano}`;
  }

  /** Nulo quando a transação não foi paga com cartão. */
  function cartaoDaTransacao(transacao: TransacaoResponse) {
    const transacaoComCartao = transacao as TransacaoComCartao;

    if (transacaoComCartao.cartao?.nome) {
      return transacaoComCartao.cartao.nome;
    }

    const id = transacaoComCartao.cartaoId;

    if (id == null) return null;

    return cartoes.find((cartao) => cartao.id === id)?.nome ?? "Cartão";
  }

  const obterNomeCartao = (transacao: TransacaoResponse) => cartaoDaTransacao(transacao) ?? "Nenhum";

  const combina = criarBusca(filtroDescricao);

  const transacoesFiltradas = transacoes.filter((t) => {
    if (tipoLancamento === "parceladas" || verRecorrentes) return false;

    if (mesDaLista !== "todos" && dayjs(t.data).format("YYYY-MM") !== mesDaLista) return false;

    if (buscando && !combina(t.descricao, [t.valor])) {
      return false;
    }

    if (filtroTipo !== "" && t.tipo !== Number(filtroTipo)) return false;

    if (filtroCategoriaId !== "" && t.categoriaId !== Number(filtroCategoriaId)) {
      return false;
    }

    return true;
  });

  const comprasParceladasFiltradas = comprasParceladas.filter((compra) => {
    if (tipoLancamento === "normais" || verRecorrentes) return false;

    // Compra parcelada entra no mês em que alguma parcela vence.
    if (mesDaLista !== "todos" && !compra.parcelas.some((parcela) => dayjs(parcela.dataVencimento).format("YYYY-MM") === mesDaLista)) return false;

    if (buscando && !combina(compra.descricao, [compra.valorTotal, ...compra.parcelas.map((parcela) => parcela.valor)])) {
      return false;
    }

    if (filtroTipo !== "" && Number(filtroTipo) !== 2) return false;

    if (filtroCategoriaId !== "" && compra.categoriaId !== filtroCategoriaId) return false;

    return true;
  });

  // Ordena e pagina cada tipo de lançamento separadamente.
  const transacoesOrdenadas = ordenarLancamentos(transacoesFiltradas, ordem, (t) => t);
  const comprasParceladasOrdenadas = ordenarLancamentos(comprasParceladasFiltradas, ordem, (compra) => ({ data: compra.dataCompra, valor: compra.valorTotal }));

  const totalPaginasTransacoes = Math.ceil(transacoesOrdenadas.length / porPagina);
  const totalPaginasParceladas = Math.ceil(comprasParceladasOrdenadas.length / porPagina);
  // Se a lista encolher (por exemplo, depois de excluir), mostra a última página que ainda existe.
  const paginaTransacoes = Math.min(paginaTransacoesEscolhida, Math.max(1, totalPaginasTransacoes));
  const paginaParceladas = Math.min(paginaParceladasEscolhida, Math.max(1, totalPaginasParceladas));
  const transacoesPaginadas = transacoesOrdenadas.slice((paginaTransacoes - 1) * porPagina, paginaTransacoes * porPagina);
  const comprasParceladasPaginadas = comprasParceladasOrdenadas.slice(
    (paginaParceladas - 1) * porPagina,
    paginaParceladas * porPagina,
  );

  // Soma do que a busca achou. No mês, a compra parcelada entra só com a parcela dele.
  const totaisDaBusca = { receita: 0, despesa: 0, investimento: 0 };
  transacoesFiltradas.forEach((t) => {
    const grupo = grupoDoLancamento(t.tipo, t.finalidadeCategoria);
    if (grupo === "despesa") totaisDaBusca.despesa += valorDaDespesa(t);
    else {
      const parte = valorNosTotais(t);
      totaisDaBusca.receita += parte.receita;
      totaisDaBusca.investimento += parte.investimento;
    }
  });
  comprasParceladasFiltradas.forEach((compra) => {
    totaisDaBusca.despesa +=
      mesDaLista === "todos"
        ? compra.valorTotal
        : compra.parcelas.filter((p) => dayjs(p.dataVencimento).format("YYYY-MM") === mesDaLista).reduce((total, p) => total + p.valor, 0);
  });

  // Uma caixinha na linha do computador e outra no cartão do celular; só uma aparece de cada vez.
  const caixinha = (t: TransacaoResponse, onde: "md" | "celular") => (
    <input
      type="checkbox"
      checked={selecionadas.has(t.id)}
      onChange={() => alternarSelecao(t.id)}
      aria-label={`Selecionar "${t.descricao}"`}
      data-testid={`caixinha-${onde}`}
      className="mr-2 h-4 w-4 align-middle accent-tinta"
    />
  );

  const mesCurto = dayjs(`${mes}-01`).locale("pt-br").format("MMM/YYYY");
  const nomeDoMes = mesDaLista === "todos" ? "Todos os meses" : dayjs(`${mesDaLista}-01`).locale("pt-br").format("MMMM [de] YYYY");

  const totalParcelasPagas = comprasParceladas.reduce((total, compra) => total + compra.parcelas.filter((parcela) => parcela.paga).length, 0);

  const totalParcelas = comprasParceladas.reduce((total, compra) => total + compra.parcelas.length, 0);

  const campoDeBusca = (
    <input
      id="busca-transacoes"
      type="search"
      className={classeCampo}
      value={filtroDescricao}
      onChange={(e) => setFiltroDescricao(e.target.value)}
      placeholder="Ex.: mercado, PETR4 ou 50,00"
    />
  );

  const outrosFiltros = (
    <>
      <div>
        <label htmlFor="filtro-categoria" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-texto-suave">Categoria</label>

        <select
          id="filtro-categoria"
          className={classeCampo}
          value={filtroCategoriaId}
          onChange={(e) => setFiltroCategoriaId(e.target.value === "" ? "" : Number(e.target.value))}
        >
          <option value="">Todas</option>

          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.descricao}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="ordem-da-lista" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-texto-suave">Ordenar por</label>

        <select id="ordem-da-lista" className={classeCampo} value={ordem} onChange={(e) => setOrdem(e.target.value as OrdemDaLista)}>
          {ORDENS.map((opcao) => (
            <option key={opcao.id} value={opcao.id}>
              {opcao.rotulo}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="botao-contorno rounded-xl border border-borda bg-superficie px-4 py-3 text-sm font-semibold text-texto-suave transition hover:border-borda hover:bg-espuma focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tinta"
        onClick={() => {
          setFiltroDescricao("");

          setFiltroCategoriaId("");
        }}
      >
        Limpar busca e categoria
      </button>
    </>
  );

  return (
    <>
      {/* LISTAGEM UNIFICADA */}

      <CardSecao
        sobretitulo={buscando && !verRecorrentes ? "Resultado da busca" : "Atividade do mês"}
        titulo="Transações"
        icone={<IconeLista />}
        descricao={!verRecorrentes && <span className="inline-block first-letter:uppercase">{nomeDoMes}</span>}
        informacao={verRecorrentes ? "As transações que se repetem entram sozinhas todo mês." : undefined}
        acoes={
          <div className="flex flex-wrap items-center gap-2">
            {!verRecorrentes && (
              // No celular a contagem tem a linha só dela: quando os dados chegam e o texto cresce, os botões não saem do lugar.
              <span className="basis-full sm:basis-auto">
                <span data-testid="contagem" className="inline-block rounded-full bg-espuma px-3 py-1.5 text-xs font-semibold text-texto-suave">
                  {carregando ? "Carregando..." : contarLancamentos(transacoesFiltradas.length, comprasParceladasFiltradas.length)}
                </span>
              </span>
            )}
            <button
              type="button"
              onClick={() => setImportacaoAberta(true)}
              className="botao-contorno inline-flex items-center justify-center rounded-lg border border-borda bg-superficie px-4 py-2.5 text-sm font-bold text-texto transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta"
            >
              Importar extrato
            </button>
            {/* No celular, o cadastro é o "+" do menu de baixo. */}
            {!celular && (
              <button
                type="button"
                onClick={() => {
                  setModelo(null);
                  setCadastroAberto(true);
                }}
                className="botao-cheio inline-flex items-center justify-center gap-1.5 rounded-lg bg-tinta px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-tinta-escura focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta focus-visible:ring-offset-2 focus-visible:ring-offset-superficie"
              >
                + Nova transação
              </button>
            )}
          </div>
        }
      >

        <div className="mb-5 flex gap-2 max-sm:gap-1">
          {[
            { value: "todos", label: "Todas" },

            { value: "normais", label: "À vista" },

            { value: "parceladas", label: "Parceladas" },

            { value: "recorrentes", label: "Todo mês" },
          ].map((aba) => (
            <button
              key={aba.value}
              type="button"
              aria-pressed={tipoLancamento === aba.value}
              onClick={() => setTipoLancamento(aba.value as TipoLancamento)}
              className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-all max-sm:flex-auto max-sm:px-1 max-sm:text-[clamp(10px,3.4vw,13px)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tinta ${
                tipoLancamento === aba.value ? "bg-tinta text-white" : "bg-espuma text-texto hover:bg-borda"
              }`}
            >
              {aba.label}
            </button>
          ))}
        </div>

        {verRecorrentes && versao > 0 && (
          <ListaRecorrentes categorias={categorias} cartoes={cartoes} versao={versao} onAlterou={onAlterou} />
        )}

        {!verRecorrentes && (
          <>
            {celular ? (
              <div className="mb-5">
                <div className="flex gap-2">
                  <label htmlFor="busca-transacoes" className="sr-only text-texto">Buscar</label>
                  {campoDeBusca}
                  <button
                    type="button"
                    aria-expanded={filtrosAbertos}
                    aria-controls="filtros-transacoes"
                    onClick={() => setFiltrosAbertos(!filtrosAbertos)}
                    className="shrink-0 rounded-xl border border-borda bg-superficie px-3 text-sm font-semibold text-texto focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tinta"
                  >
                    {filtroCategoriaId === "" ? "Filtros" : "Filtros (1)"}
                  </button>
                </div>
                <div id="filtros-transacoes" hidden={!filtrosAbertos}>
                  <div className="mt-3 grid grid-cols-1 gap-4 rounded-2xl bg-espuma/80 p-4">{outrosFiltros}</div>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-texto-suave">
                  <img src={filtro} alt="" className="icone-escuro w-5 h-5 mr-2" />
                  Filtros
                </div>

                <div className="mb-6 grid grid-cols-1 items-end gap-4 rounded-2xl bg-espuma/80 p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label htmlFor="busca-transacoes" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-texto-suave">Buscar</label>

                    {campoDeBusca}
                  </div>

                  {outrosFiltros}
                </div>
              </>
            )}

            {buscando && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-texto-suave" role="group" aria-label="Soma do resultado">
                  {([["Receitas", "receita", 1], ["Despesas", "despesa", 2], ["Investimentos", "investimento", 3]] as const)
                    .filter(([, grupo]) => totaisDaBusca[grupo] > 0)
                    .map(([rotulo, grupo, tipo]) => (
                      <span key={grupo}>
                        {rotulo} <strong className={classeTextoDoTipo(tipo)}>{formatarMoedaComum(totaisDaBusca[grupo], { oculto })}</strong>
                      </span>
                    ))}
                </div>

                {mes !== "todos" && (
                  <div role="group" aria-label="Onde buscar" className="flex flex-wrap gap-1 rounded-xl bg-espuma p-1">
                    {([[false, "Todos os meses"], [true, `Só ${mesCurto}`]] as const).map(([soNoMes, rotulo]) => (
                      <button
                        key={rotulo}
                        type="button"
                        aria-pressed={buscaSoNoMes === soNoMes}
                        onClick={() => setBuscaSoNoMes(soNoMes)}
                        className={`rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tinta ${
                          buscaSoNoMes === soNoMes ? "bg-superficie text-texto shadow-sm" : "text-texto-suave hover:text-texto"
                        }`}
                      >
                        {rotulo}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* TRANSAÇÕES COMUNS */}

        {transacoesPaginadas.length > 0 &&
          (selecionando ? (
            <BarraDaSelecao
              doFiltro={transacoesFiltradas}
              selecionadas={selecionadas}
              onSelecionadas={setSelecionadas}
              onSair={sairDaSelecao}
              categorias={categorias}
              onExcluir={onExcluir}
              onAlterou={onAlterou}
            />
          ) : (
            <div className="mb-2 flex justify-end">
              <button type="button" onClick={() => setSelecionando(true)} className={CLASSE_ACAO}>
                Selecionar
              </button>
            </div>
          ))}

        {transacoesPaginadas.length > 0 && (
          <div data-testid="titulos-da-lista" className={`mb-2 hidden px-4 text-sm font-semibold text-texto-suave lg:grid ${COLUNAS_DA_LISTA}`}>
            {["Descrição", "Valor", "Data", "Tipo", "Cartão", "Ações"].map((coluna) => (
              <span key={coluna}>{coluna}</span>
            ))}
          </div>
        )}

        {transacoesPaginadas.map((t, index) => (
          <Fragment key={`transacao-${t.id}`}>
            <div
              className={`hidden md:grid ${COLUNAS_DA_LISTA} items-center rounded-xl border border-borda px-4 py-4 mb-2 transition-colors ${
                index % 2 === 0 ? "bg-superficie" : "bg-espuma"
              } hover:bg-tinta/5`}
            >
              <div className="min-w-0 font-medium text-texto wrap-break-word">
                {selecionando && caixinha(t, "md")}
                {t.descricao}
                {t.recorrenciaId != null && <EtiquetaRecorrente />}
                {t.devolucao && <EtiquetaDevolucao />}
                <EtiquetaPrevisto data={t.data} hoje={hoje} className="ml-2 align-middle" />
                <span className="block text-sm font-normal text-texto-suave">{t.categoriaDescricao}</span>
              </div>

              <div>
                {valorDaLinha(t)}
                {vendidoPor(t) && <span className="block text-sm font-normal text-texto-suave">{vendidoPor(t)}</span>}
              </div>

              <div>{formatarData(t.data)}</div>

              <div>{obterDescricaoTipo(t)}</div>

              <div className="min-w-0 truncate" title={`Cartão: ${obterNomeCartao(t)}`} data-testid="celula-cartao">
                {obterNomeCartao(t)}
              </div>

              <div className="flex justify-start gap-2">
                <Button onClick={() => setEmEdicao({ transacao: t })} label="Editar" variant="acao" icone="editar" />

                {botaoDuplicar(t)}

                {botaoDevolucao(t)}

                <BotaoSegurar aoSegurar={() => onExcluir([t.id])} pergunta={`Excluir a transação "${t.descricao}"?`} />
              </div>
            </div>

            <div data-testid="transacao-celular" className="mb-2 rounded-xl border border-borda bg-superficie px-3.5 py-3 shadow-sm md:hidden">
              <div className="flex items-baseline justify-between gap-3">
                <div className="min-w-0 font-semibold text-texto wrap-break-word">
                  {selecionando && caixinha(t, "celular")}
                  {t.descricao}
                  {t.recorrenciaId != null && <EtiquetaRecorrente />}
                  {t.devolucao && <EtiquetaDevolucao />}
                  <EtiquetaPrevisto data={t.data} hoje={hoje} className="ml-2 align-middle" />
                </div>

                <span className="shrink-0 whitespace-nowrap">{valorDaLinha(t)}</span>
              </div>

              <p className="mt-0.5 text-sm text-texto-suave">
                {[formatarData(t.data), t.categoriaDescricao, obterDescricaoTipo(t), cartaoDaTransacao(t), vendidoPor(t)].filter(Boolean).join(" · ")}
              </p>

              <div className="mt-2.5 flex gap-2">
                <Button onClick={() => setEmEdicao({ transacao: t })} label="Editar" variant="acao" icone="editar" />

                {botaoDuplicar(t)}

                {botaoDevolucao(t)}

                <BotaoSegurar aoSegurar={() => onExcluir([t.id])} pergunta={`Excluir a transação "${t.descricao}"?`} />
              </div>
            </div>
          </Fragment>
        ))}

        {transacoesOrdenadas.length > 0 && (
          <Paginacao id="transacoes" nome="transações" total={transacoesOrdenadas.length} pagina={paginaTransacoes} onPagina={setPaginaTransacoes} porPagina={porPagina} onPorPagina={setPorPagina} />
        )}

        {/* COMPRAS PARCELADAS */}

        {comprasParceladasOrdenadas.length > 0 && (
          <ComprasParceladas
            compras={comprasParceladasPaginadas}
            quantidade={comprasParceladasOrdenadas.length}
            totalEmAberto={comprasParceladasOrdenadas.reduce((total, compra) => total + valorEmAberto(compra, pagas), 0)}
            faturasPagas={pagas}
            cartoes={cartoes}
            parcelasProcessando={parcelasProcessando}
            excluindoId={deletingCompraId}
            edicaoBloqueada={emEdicao !== null}
            onAlternarPagamento={alternarPagamento}
            onEditar={(compra) => setEmEdicao({ compra })}
            onExcluir={setCompraExcluindo}
          />
        )}

        {comprasParceladasOrdenadas.length > 0 && (
          <Paginacao id="parceladas" nome="compras parceladas" total={comprasParceladasOrdenadas.length} pagina={paginaParceladas} onPagina={setPaginaParceladas} porPagina={porPagina} onPorPagina={setPorPagina} />
        )}

        {!carregando && !verRecorrentes && transacoesFiltradas.length === 0 && comprasParceladasFiltradas.length === 0 && (
          <div className="rounded-2xl border border-dashed border-borda bg-espuma px-5 py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-espuma text-tinta">
              <span className="text-xl">⌕</span>
            </div>

            <p className="font-semibold text-texto-suave">Nenhuma transação encontrada</p>

            <p className="mt-1 text-sm text-texto-suave">Mude a busca e os filtros, ou adicione uma transação.</p>
          </div>
        )}

        {comprasParceladas.length > 0 && tipoLancamento !== "normais" && !verRecorrentes && (
          <p className="mt-4 text-sm text-texto-suave">
            Você já pagou {totalParcelasPagas} de {totalParcelas} parcelas.
          </p>
        )}
      </CardSecao>

      {emEdicao && (
        <ModalEditarLancamento lancamento={emEdicao} categorias={categorias} cartoes={cartoes} transacoes={transacoes} onFechar={() => setEmEdicao(null)} onAlterou={onAlterou} />
      )}
      {compraExcluindo && (
        <ModalExcluir
          titulo={`Excluir a compra "${compraExcluindo.descricao}"?`}
          onFechar={() => setCompraExcluindo(null)}
          onConfirmar={() => void excluirCompraParcelada(compraExcluindo)}
        >
          A compra e todas as {compraExcluindo.quantidadeParcelas} parcelas serão apagadas, inclusive as já pagas. Não dá para desfazer.
        </ModalExcluir>
      )}
      <ModalNovaTransacao aberto={cadastroAberto} modelo={modelo} transacoes={transacoes} onFechar={() => setCadastroAberto(false)} onCriou={onAlterou} />
      {importacaoAberta && <ModalImportar onFechar={() => setImportacaoAberta(false)} onImportou={onAlterou} />}
    </>
  );
}
