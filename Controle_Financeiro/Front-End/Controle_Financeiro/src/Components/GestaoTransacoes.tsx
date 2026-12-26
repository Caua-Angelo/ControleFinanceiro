import { Fragment, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import toast from "react-hot-toast";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { listarTransacoes, deletarTransacao, alterarTransacao, type TransacaoRequest } from "../Services/TransacaoService";

import {
  listarComprasParceladas,
  criarCompraParcelada,
  atualizarCompraParcelada,
  deletarCompraParcelada,
  marcarParcelaComoPaga,
  reabrirParcela,
} from "../Services/CompraParceladaService";

import { consultarCategoria } from "../Services/CategoriaService";

import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";

import { getUsuarioLogado, type UsuarioLogadoResponse } from "../Services/UsuarioService";

import type { CategoriaResponse } from "../Types/CategoriaResponse";

import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import { classeTextoDoTipo, grupoDoLancamento } from "../theme/coresDoTipo";
import { criarBusca } from "../Utils/busca";
import { formatarValor as formatarMoedaComum } from "../Utils/formatarValor";
import { valorEmAberto } from "../Utils/parcelas";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { mensagemErroApi, mensagemErroCarregar } from "../Utils/mensagemErroApi";
import type { TipoLancamento } from "../Types/TipoLancamento";

import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";

import { BotaoSegurar } from "./BotaoSegurar";
import { Button } from "./Button";
import { CardSecao } from "./CardSecao";
import { ComprasParceladas } from "./ComprasParceladas";
import { ListaRecorrentes } from "./ListaRecorrentes";
import { ModalImportar } from "./ModalImportar";
import { ModalNovaTransacao } from "./ModalNovaTransacao";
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
  /** Avisado depois de criar, editar, excluir ou pagar parcela, para o Resumo recarregar os totais. */
  onAlterou?: () => void;
}

/** "15 transações e 3 parceladas": as mesmas contas do rodapé de cada lista. */
function contarLancamentos(transacoes: number, parceladas: number) {
  const partes = [
    transacoes > 0 && `${transacoes} ${transacoes === 1 ? "transação" : "transações"}`,
    parceladas > 0 && `${parceladas} ${parceladas === 1 ? "parcelada" : "parceladas"}`,
  ].filter(Boolean);
  return partes.join(" e ") || "Nenhum lançamento";
}

function EtiquetaRecorrente() {
  return <span className="ml-2 inline-block rounded-full align-middle bg-tinta/10 px-2.5 py-0.5 text-xs font-semibold text-tinta">Recorrente</span>;
}

/** Tela única de transações (aba Transações do Resumo): lista do mês com filtros, cadastro em modal, edição, exclusão e parcelas. */
export function GestaoTransacoes({ mes, tipo: tipoDaBarra, lista: tipoLancamento, onLista: setTipoLancamento, onAlterou }: GestaoTransacoesProps) {
  const { oculto } = useValoresVisiveis();
  const [transacoes, setTransacoes] = useState<TransacaoResponse[]>([]);

  const [comprasParceladas, setComprasParceladas] = useState<CompraParceladaResponse[]>([]);

  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);

  const [cartoes, setCartoes] = useState<CartaoResponse[]>([]);

  const [usuario, setUsuario] = useState<UsuarioLogadoResponse | null>(null);

  const [filtroDescricao, setFiltroDescricao] = useState("");
  const [buscaSoNoMes, setBuscaSoNoMes] = useState(false);
  const buscando = filtroDescricao.trim() !== "";
  // A busca procura em todos os meses, a não ser que a pessoa peça só o mês do Período.
  const mesDaLista = buscando && !buscaSoNoMes ? "todos" : mes;

  // O tipo vem do filtro "Todos os tipos" da barra do Resumo.
  const filtroTipo: number | "" = tipoDaBarra === "todos" ? "" : tipoDaBarra;

  const [filtroCategoriaId, setFiltroCategoriaId] = useState<number | "">("");

  const [cadastroAberto, setCadastroAberto] = useState(false);
  const [importacaoAberta, setImportacaoAberta] = useState(false);

  const verRecorrentes = tipoLancamento === "recorrentes";

  // 0 até a primeira carga: listar as transações é o que lança as recorrentes vencidas, então a lista de recorrentes vem depois.
  const [versaoTransacoes, setVersaoTransacoes] = useState(0);

  const carregando = versaoTransacoes === 0;

  function avisarAlteracao() {
    onAlterou?.();
  }

  const [paginaTransacoesEscolhida, setPaginaTransacoes] = useState(1);
  const [paginaParceladasEscolhida, setPaginaParceladas] = useState(1);
  const TRANSACOES_POR_PAGINA = 6;
  const PARCELADAS_POR_PAGINA = 6;

  // Trocar qualquer filtro volta para a primeira página. Ajustar durante a renderização evita um efeito só para isso.
  const filtros = JSON.stringify([filtroDescricao, filtroTipo, filtroCategoriaId, tipoLancamento, mesDaLista]);
  const [filtrosAnteriores, setFiltrosAnteriores] = useState(filtros);
  if (filtros !== filtrosAnteriores) {
    setFiltrosAnteriores(filtros);
    setPaginaTransacoes(1);
    setPaginaParceladas(1);
  }

  const [parcelasProcessando, setParcelasProcessando] = useState<number[]>([]);

  const [showModal, setShowModal] = useState(false);

  const modalEdicao = useRef<HTMLDivElement>(null);

  // Com o foco dentro do modal, o Esc funciona logo ao abrir.
  useEffect(() => {
    if (showModal) modalEdicao.current?.focus();
  }, [showModal]);

  const [transacaoSelecionada, setTransacaoSelecionada] = useState<TransacaoResponse | null>(null);

  const [compraParceladaSelecionada, setCompraParceladaSelecionada] = useState<CompraParceladaResponse | null>(null);

  const [descricaoEdit, setDescricaoEdit] = useState("");

  const [valorEdit, setValorEdit] = useState("");

  const [tipoEdit, setTipoEdit] = useState<TipoTransacao | "">("");

  const [categoriaIdEdit, setCategoriaIdEdit] = useState<number | "">("");

  const [dataEdit, setDataEdit] = useState("");

  const [cartaoIdEdit, setCartaoIdEdit] = useState<number | "">("");

  const [quantidadeParcelasEdit, setQuantidadeParcelasEdit] = useState("2");

  const [loadingEditar, setLoadingEditar] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [deletingCompraId, setDeletingCompraId] = useState<number | null>(null);

  const [formaPagamentoEdit, setFormaPagamentoEdit] = useState<"" | "dinheiro" | "cartao">("");

  // Despesa antiga com categoria de investimento aparece como Investimento, como nos totais do Resumo.
  function obterDescricaoTipo(tipoTransacao: number, finalidadeCategoria?: number) {
    const rotulos = { receita: "Receita", despesa: "Despesa", investimento: "Investimento" } as const;
    return rotulos[grupoDoLancamento(tipoTransacao, finalidadeCategoria)];
  }


  const classeCampo =
    "w-full rounded-xl border border-borda bg-superficie px-3.5 py-3 text-sm text-texto shadow-sm outline-none transition placeholder:text-texto-suave hover:border-borda focus:border-tinta focus:ring-4 focus:ring-tinta/15 disabled:cursor-not-allowed disabled:bg-espuma disabled:text-texto-suave";

  useEffect(() => {
    async function carregarDados() {
      try {
        const [transacoesData, comprasData, categoriasData, usuarioData, cartoesData] = await Promise.all([
          listarTransacoes(),

          listarComprasParceladas(),

          consultarCategoria(),

          getUsuarioLogado(),

          consultarCartoes(),
        ]);

        setTransacoes(transacoesData);

        setComprasParceladas(comprasData);

        setCategorias(categoriasData);

        setUsuario(usuarioData);

        setCartoes(cartoesData);
      } catch (error) {
        console.error(error);

        toast.error(mensagemErroCarregar(error, "Erro ao carregar os dados financeiros."));
      } finally {
        setVersaoTransacoes((versao) => versao + 1);
      }
    }

    carregarDados();
  }, []);

  const categoriasFiltradasEdit = (Array.isArray(categorias) ? categorias : []).filter((categoria) => {
    if (tipoEdit === "") return false;

    if (tipoEdit === TipoTransacao.Receita) {
      return categoria.finalidade === Finalidade.Receita;
    }

    if (tipoEdit === TipoTransacao.Despesa) {
      return categoria.finalidade === Finalidade.Despesa;
    }

    if (tipoEdit === TipoTransacao.Investimento) {
      return categoria.finalidade === Finalidade.Investimento;
    }

    return false;
  });

  const campoCategoriaEdit = (
    <div className="mb-4">
      <label htmlFor="categoria-edit" className="mb-1.5 block text-sm font-semibold text-texto-suave">
        Categoria
      </label>

      <select
        id="categoria-edit"
        className={classeCampo}
        value={categoriaIdEdit}
        onChange={(e) => setCategoriaIdEdit(e.target.value === "" ? "" : Number(e.target.value))}
      >
        <option value="">Selecione</option>

        {categoriasFiltradasEdit.map((categoria) => (
          <option key={categoria.id} value={categoria.id}>
            {categoria.descricao}
          </option>
        ))}
      </select>
    </div>
  );

  async function listarTodasTransacoes() {
    const dados = await listarTransacoes();

    setTransacoes(dados);
  }

  async function listarTodasComprasParceladas() {
    const dados = await listarComprasParceladas();

    setComprasParceladas(dados);
  }

  async function aoCriar() {
    try {
      await Promise.all([listarTodasTransacoes(), listarTodasComprasParceladas()]);
    } catch (error) {
      console.error(error);

      toast.error(mensagemErroCarregar(error, "Erro ao atualizar a lista de transações."));
    }

    setVersaoTransacoes((versao) => versao + 1);

    avisarAlteracao();
  }

  async function DeletarTransacao(id: number) {
    try {
      setDeletingId(id);

      await deletarTransacao(id);

      await listarTodasTransacoes();

      toast.success("Transação excluída com sucesso!");

      avisarAlteracao();
    } catch (error) {
      console.error(error);

      toast.error(mensagemErroApi(error, "Erro ao excluir transação."));
    } finally {
      setDeletingId(null);
    }
  }

  async function excluirCompraParcelada(compra: CompraParceladaResponse) {
    if (!window.confirm(`Deseja excluir a compra "${compra.descricao}" e todas as suas parcelas?`)) {
      return;
    }

    try {
      setDeletingCompraId(compra.id);

      await deletarCompraParcelada(compra.id);

      await listarTodasComprasParceladas();

      toast.success("Compra parcelada excluída com sucesso!");

      avisarAlteracao();
    } catch (error) {
      console.error(error);

      toast.error(mensagemErroApi(error, "Erro ao excluir compra parcelada."));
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

      await listarTodasComprasParceladas();

      toast.success(paga ? "Parcela reaberta com sucesso!" : "Parcela marcada como paga!");

      avisarAlteracao();
    } catch (error) {
      console.error(error);

      toast.error(mensagemErroApi(error, "Não foi possível atualizar a parcela."));
    } finally {
      setParcelasProcessando((prev) => prev.filter((id) => id !== parcelaId));
    }
  }

  function abrirModalEditar(transacao: TransacaoResponse) {
    window.scrollTo({ top: 0, behavior: "instant" });
    const transacaoComCartao = transacao as TransacaoComCartao;

    setTransacaoSelecionada(transacao);

    setCompraParceladaSelecionada(null);

    setDescricaoEdit(transacao.descricao);

    setValorEdit(transacao.valor.toFixed(2).replace(".", ","));

    setTipoEdit(transacao.tipo);

    setCategoriaIdEdit(transacao.categoriaId);

    setDataEdit(transacao.data.split("T")[0]);

    setCartaoIdEdit(transacaoComCartao.cartaoId ?? "");

    setQuantidadeParcelasEdit("1");

    setFormaPagamentoEdit(transacao.tipo === 2 ? (transacaoComCartao.cartaoId ? "cartao" : "dinheiro") : "");

    setShowModal(true);
  }

  function abrirModalEditarCompra(compra: CompraParceladaResponse) {
    window.scrollTo({ top: 0, behavior: "instant" });
    setTransacaoSelecionada(null);

    setCompraParceladaSelecionada(compra);

    setTipoEdit(TipoTransacao.Despesa);

    setCategoriaIdEdit(compra.categoriaId);

    setDescricaoEdit(compra.descricao);

    setValorEdit(compra.valorTotal.toFixed(2).replace(".", ","));

    setDataEdit(compra.dataCompra.split("T")[0]);

    setCartaoIdEdit(compra.cartaoId);

    setFormaPagamentoEdit("cartao");

    setQuantidadeParcelasEdit(String(compra.quantidadeParcelas));

    setShowModal(true);
  }

  function fecharModalEditar() {
    setShowModal(false);

    setTransacaoSelecionada(null);

    setCompraParceladaSelecionada(null);
  }

  async function editarTransacao() {
    if (!descricaoEdit.trim() || valorEdit === "" || !dataEdit) {
      toast.error("Preencha todos os campos obrigatórios.");

      return;
    }

    const valorNumerico = Number(valorEdit.replace(",", "."));

    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      toast.error("Informe um valor válido.");

      return;
    }

    if (compraParceladaSelecionada) {
      if (dataEdit > dayjs().format("YYYY-MM-DD")) {
        toast.error("A data da compra parcelada não pode ser futura.");
        return;
      }

      if (categoriaIdEdit === "") {
        toast.error("Selecione uma categoria para a compra parcelada.");

        return;
      }

      if (cartaoIdEdit === "") {
        toast.error("Selecione um cartão.");

        return;
      }

      if (Number(quantidadeParcelasEdit) < 2 || Number(quantidadeParcelasEdit) > 60) {
        toast.error("A quantidade deve estar entre 2 e 60 parcelas.");

        return;
      }

      if (compraParceladaSelecionada.parcelas.some((parcela) => parcela.paga)) {
        toast.error("Não é possível editar uma compra com parcelas pagas.");

        return;
      }

      try {
        setLoadingEditar(true);

        await atualizarCompraParcelada(compraParceladaSelecionada.id, {
          descricao: descricaoEdit.trim(),

          valorTotal: valorNumerico,

          quantidadeParcelas: Number(quantidadeParcelasEdit),

          dataCompra: dayjs(dataEdit).format("YYYY-MM-DD"),

          cartaoId: Number(cartaoIdEdit),

          categoriaId: Number(categoriaIdEdit),
        });

        await listarTodasComprasParceladas();

        toast.success("Compra parcelada atualizada com sucesso!");

        avisarAlteracao();

        setShowModal(false);

        setCompraParceladaSelecionada(null);
      } catch (error) {
        console.error(error);

        toast.error(mensagemErroApi(error, "Erro ao atualizar compra parcelada."));
      } finally {
        setLoadingEditar(false);
      }

      return;
    }

    if (!transacaoSelecionada || !usuario?.id) {
      toast.error("Usuário ou transação não encontrados.");

      return;
    }

    if (tipoEdit === "" || categoriaIdEdit === "") {
      toast.error("Preencha o tipo e a categoria.");

      return;
    }

    if (Number(tipoEdit) === 2 && formaPagamentoEdit === "") {
      toast.error("Selecione a forma de pagamento da despesa.");

      return;
    }

    if (Number(tipoEdit) === 2 && formaPagamentoEdit === "cartao" && cartaoIdEdit === "") {
      toast.error("Selecione um cartão.");

      return;
    }

    if (Number(tipoEdit) !== 2 && cartaoIdEdit !== "") {
      toast.error("Cartão de crédito só pode ser associado a despesas.");

      return;
    }

    try {
      setLoadingEditar(true);

      // Converter uma despesa normal em compra parcelada quando selecionado cartão e 2+ parcelas.

      if (Number(tipoEdit) === 2 && formaPagamentoEdit === "cartao" && Number(quantidadeParcelasEdit) >= 2) {
        if (!cartaoIdEdit) {
          toast.error("Selecione um cartão para parcelar a compra.");

          return;
        }

        await criarCompraParcelada({
          descricao: descricaoEdit.trim(),

          valorTotal: valorNumerico,

          quantidadeParcelas: Number(quantidadeParcelasEdit),

          dataCompra: dayjs(dataEdit).format("YYYY-MM-DD"),

          cartaoId: Number(cartaoIdEdit),

          categoriaId: Number(categoriaIdEdit),
        });

        await deletarTransacao(transacaoSelecionada.id);

        await Promise.all([listarTodasTransacoes(), listarTodasComprasParceladas()]);

        toast.success("Transação convertida em compra parcelada!");

        avisarAlteracao();

        setShowModal(false);

        setTransacaoSelecionada(null);

        setQuantidadeParcelasEdit("1");

        return;
      }

      const payload: TransacaoRequest = {
        descricao: descricaoEdit.trim(),

        valor: valorNumerico,

        tipo: tipoEdit as TipoTransacao,

        categoriaId: Number(categoriaIdEdit),

        data: dayjs(dataEdit).format("YYYY-MM-DD"),

        usuarioId: usuario.id,

        cartaoId: Number(tipoEdit) === 2 && formaPagamentoEdit === "cartao" && cartaoIdEdit !== "" ? Number(cartaoIdEdit) : null,
      };

      await alterarTransacao(transacaoSelecionada.id, payload);

      await listarTodasTransacoes();

      toast.success("Transação atualizada com sucesso!");

      avisarAlteracao();

      setShowModal(false);

      setTransacaoSelecionada(null);
    } catch (error) {
      console.error(error);

      toast.error(mensagemErroApi(error, "Erro ao atualizar transação."));
    } finally {
      setLoadingEditar(false);
    }
  }

  // A lista e as compras parceladas respeitam o olhinho.
  function formatarValor(valor: number, tipo: number) {
    const sinal = tipo === 1 ? "+ " : "- ";
    return sinal + formatarMoedaComum(valor, { oculto });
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

    // O DTO atual de compra parcelada não contém CategoriaId.

    // Por isso, não é possível filtrar compras parceladas por categoria ainda.

    return true;
  });

  // Ordena pelas datas mais recentes e pagina cada tipo de lançamento separadamente.
  const transacoesOrdenadas = [...transacoesFiltradas].sort((a, b) => dayjs(b.data).valueOf() - dayjs(a.data).valueOf());
  const comprasParceladasOrdenadas = [...comprasParceladasFiltradas].sort((a, b) => dayjs(b.dataCompra).valueOf() - dayjs(a.dataCompra).valueOf());

  const totalPaginasTransacoes = Math.ceil(transacoesOrdenadas.length / TRANSACOES_POR_PAGINA);
  const totalPaginasParceladas = Math.ceil(comprasParceladasOrdenadas.length / PARCELADAS_POR_PAGINA);
  // Se a lista encolher (por exemplo, depois de excluir), mostra a última página que ainda existe.
  const paginaTransacoes = Math.min(paginaTransacoesEscolhida, Math.max(1, totalPaginasTransacoes));
  const paginaParceladas = Math.min(paginaParceladasEscolhida, Math.max(1, totalPaginasParceladas));
  const transacoesPaginadas = transacoesOrdenadas.slice((paginaTransacoes - 1) * TRANSACOES_POR_PAGINA, paginaTransacoes * TRANSACOES_POR_PAGINA);
  const comprasParceladasPaginadas = comprasParceladasOrdenadas.slice(
    (paginaParceladas - 1) * PARCELADAS_POR_PAGINA,
    paginaParceladas * PARCELADAS_POR_PAGINA,
  );

  // Soma do que a busca achou. No mês, a compra parcelada entra só com a parcela dele.
  const totaisDaBusca = { receita: 0, despesa: 0, investimento: 0 };
  transacoesFiltradas.forEach((t) => (totaisDaBusca[grupoDoLancamento(t.tipo, t.finalidadeCategoria)] += t.valor));
  comprasParceladasFiltradas.forEach((compra) => {
    totaisDaBusca.despesa +=
      mesDaLista === "todos"
        ? compra.valorTotal
        : compra.parcelas.filter((p) => dayjs(p.dataVencimento).format("YYYY-MM") === mesDaLista).reduce((total, p) => total + p.valor, 0);
  });

  const mesCurto = dayjs(`${mes}-01`).locale("pt-br").format("MMM/YYYY");
  const nomeDoMes = mesDaLista === "todos" ? "Todos os meses" : dayjs(`${mesDaLista}-01`).locale("pt-br").format("MMMM [de] YYYY");

  const totalParcelasPagas = comprasParceladas.reduce((total, compra) => total + compra.parcelas.filter((parcela) => parcela.paga).length, 0);

  const totalParcelas = comprasParceladas.reduce((total, compra) => total + compra.parcelas.length, 0);

  return (
    <>
      {/* LISTAGEM UNIFICADA */}

      <CardSecao
        sobretitulo={buscando && !verRecorrentes ? "Resultado da busca" : "Atividade do mês"}
        titulo="Transações"
        icone={<IconeLista />}
        descricao={<span className="inline-block first-letter:uppercase">{verRecorrentes ? "Repetem todo mês, em qualquer período" : nomeDoMes}</span>}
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
              className="botao-contorno inline-flex items-center justify-center rounded-lg border border-borda bg-superficie px-4 py-2.5 text-sm font-bold text-texto transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
            >
              Importar extrato
            </button>
            <button
              type="button"
              onClick={() => setCadastroAberto(true)}
              className="botao-cheio inline-flex items-center justify-center gap-1.5 rounded-lg bg-tinta px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-tinta-escura focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
            >
              + Nova transação
            </button>
          </div>
        }
      >

        <div className="flex flex-wrap gap-2 mb-5">
          {[
            { value: "todos", label: "Todas" },

            { value: "normais", label: "À vista / Normais" },

            { value: "parceladas", label: "Parceladas" },

            { value: "recorrentes", label: "Recorrentes" },
          ].map((aba) => (
            <button
              key={aba.value}
              type="button"
              aria-pressed={tipoLancamento === aba.value}
              onClick={() => setTipoLancamento(aba.value as TipoLancamento)}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tinta/20 ${
                tipoLancamento === aba.value ? "bg-tinta text-white" : "bg-espuma text-texto hover:bg-borda"
              }`}
            >
              {aba.label}
            </button>
          ))}
        </div>

        {verRecorrentes && versaoTransacoes > 0 && (
          <ListaRecorrentes categorias={categorias} cartoes={cartoes} versao={versaoTransacoes} onAlterou={aoCriar} />
        )}

        {!verRecorrentes && (
          <>
            <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-texto-suave">
              <img src={filtro} alt="Filtros" className="icone-escuro w-5 h-5 mr-2" />
              Filtros
            </div>

            <div className="mb-6 grid grid-cols-1 items-end gap-4 rounded-2xl bg-espuma/80 p-4 sm:grid-cols-3">
              <div>
                <label htmlFor="busca-transacoes" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-texto-suave">Buscar</label>

                <input
                  id="busca-transacoes"
                  type="search"
                  className={classeCampo}
                  value={filtroDescricao}
                  onChange={(e) => setFiltroDescricao(e.target.value)}
                  placeholder="Descrição, ativo ou valor"
                />
              </div>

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

              <button
                type="button"
                className="botao-contorno rounded-xl border border-borda bg-superficie px-4 py-3 text-sm font-semibold text-texto-suave transition hover:border-borda hover:bg-espuma focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tinta/20"
                onClick={() => {
                  setFiltroDescricao("");

                  setFiltroCategoriaId("");
                }}
              >
                Limpar filtros
              </button>
            </div>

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
                        className={`rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tinta/20 ${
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

        {transacoesPaginadas.map((t, index) => (
          <Fragment key={`transacao-${t.id}`}>
            <div
              className={`hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_1fr_205px] items-center gap-3 rounded-xl border border-borda px-4 py-4 mb-2 transition-colors ${
                index % 2 === 0 ? "bg-superficie" : "bg-espuma"
              } hover:bg-tinta/5`}
            >
              <div className="font-medium text-texto wrap-break-word">
                {t.descricao}
                {t.recorrenciaId != null && <EtiquetaRecorrente />}
              </div>

              <div className={`font-semibold ${classeTextoDoTipo(t.tipo, t.finalidadeCategoria)}`}>{formatarValor(t.valor, t.tipo)}</div>

              <div>{formatarData(t.data)}</div>

              <div>{obterDescricaoTipo(t.tipo, t.finalidadeCategoria)}</div>

              <div className="min-w-0 truncate" title={obterNomeCartao(t)} data-testid="celula-cartao">
                {obterNomeCartao(t)}
              </div>

              <div className="flex justify-start gap-2">
                <Button onClick={() => abrirModalEditar(t)} label="Editar" variant="acao" icone="editar" disabled={loadingEditar} />

                <BotaoSegurar aoSegurar={() => DeletarTransacao(t.id)} pergunta={`Excluir a transação "${t.descricao}"?`} disabled={deletingId === t.id} />
              </div>
            </div>

            <div data-testid="transacao-celular" className="mb-2 rounded-xl border border-borda bg-superficie px-3.5 py-3 shadow-sm md:hidden">
              <div className="flex items-baseline justify-between gap-3">
                <div className="min-w-0 font-semibold text-texto wrap-break-word">
                  {t.descricao}
                  {t.recorrenciaId != null && <EtiquetaRecorrente />}
                </div>

                <span className={`shrink-0 whitespace-nowrap font-semibold ${classeTextoDoTipo(t.tipo, t.finalidadeCategoria)}`}>{formatarValor(t.valor, t.tipo)}</span>
              </div>

              <p className="mt-0.5 text-sm text-texto-suave">
                {[formatarData(t.data), obterDescricaoTipo(t.tipo, t.finalidadeCategoria), cartaoDaTransacao(t)].filter(Boolean).join(" · ")}
              </p>

              <div className="mt-2.5 flex gap-2">
                <Button onClick={() => abrirModalEditar(t)} label="Editar" variant="acao" icone="editar" disabled={loadingEditar} />

                <BotaoSegurar aoSegurar={() => DeletarTransacao(t.id)} pergunta={`Excluir a transação "${t.descricao}"?`} disabled={deletingId === t.id} />
              </div>
            </div>
          </Fragment>
        ))}

        {transacoesOrdenadas.length > 0 && tipoLancamento !== "parceladas" && (
          <div className="mb-8 mt-4 flex flex-col items-center justify-between gap-3 border-b border-borda pb-6 sm:flex-row">
            <p className="text-sm text-texto-suave">
              Mostrando {Math.min((paginaTransacoes - 1) * TRANSACOES_POR_PAGINA + 1, transacoesOrdenadas.length)}–
              {Math.min(paginaTransacoes * TRANSACOES_POR_PAGINA, transacoesOrdenadas.length)} de {transacoesOrdenadas.length} transações
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaginaTransacoes(paginaTransacoes - 1)}
                disabled={paginaTransacoes === 1}
                className="botao-contorno rounded-lg border border-borda px-3 py-2 text-sm font-semibold text-texto hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-40 transition"
              >
                Anterior
              </button>
              <span className="min-w-20 text-center text-sm text-texto-suave">
                Página {paginaTransacoes} de {Math.max(1, totalPaginasTransacoes)}
              </span>
              <button
                type="button"
                onClick={() => setPaginaTransacoes(paginaTransacoes + 1)}
                disabled={paginaTransacoes >= totalPaginasTransacoes}
                className="botao-contorno rounded-lg border border-borda px-3 py-2 text-sm font-semibold text-texto hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-40 transition"
              >
                Próxima
              </button>
            </div>
          </div>
        )}

        {/* COMPRAS PARCELADAS */}

        {comprasParceladasOrdenadas.length > 0 && (
          <ComprasParceladas
            compras={comprasParceladasPaginadas}
            quantidade={comprasParceladasOrdenadas.length}
            totalEmAberto={comprasParceladasOrdenadas.reduce((total, compra) => total + valorEmAberto(compra), 0)}
            cartoes={cartoes}
            parcelasProcessando={parcelasProcessando}
            excluindoId={deletingCompraId}
            edicaoBloqueada={loadingEditar}
            onAlternarPagamento={alternarPagamento}
            onEditar={abrirModalEditarCompra}
            onExcluir={excluirCompraParcelada}
          />
        )}

        {comprasParceladasOrdenadas.length > 0 && tipoLancamento !== "normais" && (
          <div className="mb-4 mt-4 flex flex-col items-center justify-between gap-3 border-b border-borda pb-6 sm:flex-row">
            <p className="text-sm text-texto-suave">
              Mostrando {Math.min((paginaParceladas - 1) * PARCELADAS_POR_PAGINA + 1, comprasParceladasOrdenadas.length)}–
              {Math.min(paginaParceladas * PARCELADAS_POR_PAGINA, comprasParceladasOrdenadas.length)} de {comprasParceladasOrdenadas.length} compras
              parceladas
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaginaParceladas(paginaParceladas - 1)}
                disabled={paginaParceladas === 1}
                className="botao-contorno rounded-lg border border-borda px-3 py-2 text-sm font-semibold text-texto hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-40 transition"
              >
                Anterior
              </button>
              <span className="min-w-20 text-center text-sm text-texto-suave">
                Página {paginaParceladas} de {Math.max(1, totalPaginasParceladas)}
              </span>
              <button
                type="button"
                onClick={() => setPaginaParceladas(paginaParceladas + 1)}
                disabled={paginaParceladas >= totalPaginasParceladas}
                className="botao-contorno rounded-lg border border-borda px-3 py-2 text-sm font-semibold text-texto hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-40 transition"
              >
                Próxima
              </button>
            </div>
          </div>
        )}

        {!carregando && !verRecorrentes && transacoesFiltradas.length === 0 && comprasParceladasFiltradas.length === 0 && (
          <div className="rounded-2xl border border-dashed border-borda bg-espuma px-5 py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-espuma text-tinta">
              <span className="text-xl">⌕</span>
            </div>

            <p className="font-semibold text-texto-suave">Nenhum lançamento encontrado</p>

            <p className="mt-1 text-sm text-texto-suave">Tente ajustar os filtros ou cadastre uma nova transação.</p>
          </div>
        )}

        {comprasParceladas.length > 0 && tipoLancamento !== "normais" && !verRecorrentes && (
          <p className="mt-4 text-sm text-texto-suave">
            Progresso geral das parcelas: {totalParcelasPagas} de {totalParcelas} pagas.
          </p>
        )}
      </CardSecao>

      {/* MODAL DE EDIÇÃO */}

      {showModal &&
        (transacaoSelecionada || compraParceladaSelecionada) &&
        createPortal(
          <div
            data-testid="modal-edicao"
            ref={modalEdicao}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={compraParceladaSelecionada ? "Editar compra parcelada" : "Editar transação"}
            onKeyDown={(evento) => {
              if (evento.key === "Escape" && !loadingEditar) fecharModalEditar();
            }}
            className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
          >
            <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-superficie/60 bg-superficie p-5 shadow-2xl sm:p-7">
              <button
                type="button"
                aria-label="Fechar edição"
                onClick={fecharModalEditar}
                disabled={loadingEditar}
                className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>

              <h2 className="titulo-degrade mb-2 pr-10 text-2xl font-bold tracking-tight">
                {compraParceladaSelecionada ? "Editar Compra Parcelada" : "Editar Transação"}
              </h2>

              <div className="mb-4">
                <label htmlFor="input-descricao" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                  Descrição
                </label>

                <input id="input-descricao" className={classeCampo} value={descricaoEdit} onChange={(e) => setDescricaoEdit(e.target.value)} />
              </div>

              <div className="mb-4">
                <label htmlFor="input-valor" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                  {compraParceladaSelecionada ? "Valor total" : "Valor"}
                </label>

                <input
                  id="input-valor"
                  inputMode="decimal"
                  className={classeCampo}
                  value={valorEdit}
                  onChange={(e) => setValorEdit(e.target.value)}
                />
              </div>

              <div className="mb-4">
                <label htmlFor="input-data" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                  {compraParceladaSelecionada ? "Data da compra" : "Data"}
                </label>

                <input id="input-data" type="date" max={compraParceladaSelecionada ? dayjs().format("YYYY-MM-DD") : undefined} className={classeCampo} value={dataEdit} onChange={(e) => setDataEdit(e.target.value)} />
              </div>

              {compraParceladaSelecionada ? (
                <>
                  {campoCategoriaEdit}

                  <div className="mb-4">
                    <label htmlFor="parcelas-edit" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                      Quantidade de parcelas
                    </label>

                    <select
                      id="parcelas-edit"
                      className={classeCampo}
                      value={quantidadeParcelasEdit}
                      onChange={(e) => setQuantidadeParcelasEdit(e.target.value)}
                    >
                      {Array.from({ length: 59 }, (_, i) => i + 2).map((qtd) => (
                        <option key={qtd} value={qtd}>
                          {qtd}x
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="cartao-edit" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                      Cartão de crédito
                    </label>

                    <select
                      id="cartao-edit"
                      className={classeCampo}
                      value={cartaoIdEdit}
                      onChange={(e) => setCartaoIdEdit(e.target.value === "" ? "" : Number(e.target.value))}
                    >
                      <option value="">Selecione o cartão</option>

                      {cartoes.map((cartao) => (
                        <option key={cartao.id} value={cartao.id}>
                          {cartao.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p className="mb-4 text-xs text-texto-suave">Compras com parcelas pagas não podem ser editadas.</p>
                </>
              ) : (
                <>
                  <div className="mb-4">
                    <label htmlFor="tipo-edit" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                      Tipo
                    </label>

                    <select
                      id="tipo-edit"
                      className={classeCampo}
                      value={tipoEdit}
                      onChange={(e) => {
                        const novoTipo = e.target.value === "" ? "" : Number(e.target.value) as TipoTransacao;

                        setTipoEdit(novoTipo);

                        setCategoriaIdEdit("");

                        setFormaPagamentoEdit("");

                        setCartaoIdEdit("");
                      }}
                    >
                      <option value="">Selecione</option>

              <option value={1}>Receita</option>

                      <option value={2}>Despesa</option>

                      <option value={3}>Investimento</option>
                    </select>
                  </div>

                  {campoCategoriaEdit}

                  {tipoEdit === 2 && (
                    <div className="mb-4">
                      <label className="mb-2 block text-sm font-semibold text-texto-suave">Como você pagou?</label>

                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setFormaPagamentoEdit("dinheiro");

                            setCartaoIdEdit("");

                            setQuantidadeParcelasEdit("1");
                          }}
                          className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                            formaPagamentoEdit === "dinheiro"
                              ? "border-tinta bg-espuma text-texto ring-2 ring-tinta/20"
                              : "border-borda bg-superficie text-texto-suave hover:border-borda"
                          }`}
                        >
                          Dinheiro / Débito / Pix
                        </button>

                        <button
                          type="button"
                          onClick={() => setFormaPagamentoEdit("cartao")}
                          className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                            formaPagamentoEdit === "cartao"
                              ? "border-tinta bg-espuma text-texto ring-2 ring-tinta/20"
                              : "border-borda bg-superficie text-texto-suave hover:border-borda"
                          }`}
                        >
                          Cartão de crédito
                        </button>
                      </div>
                    </div>
                  )}

                  {tipoEdit === 2 && formaPagamentoEdit === "cartao" && (
                    <>
                      <div className="mb-4">
                        <label htmlFor="parcelas-normal-edit" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                          Parcelas
                        </label>

                        <select
                          id="parcelas-normal-edit"
                          className={classeCampo}
                          value={quantidadeParcelasEdit}
                          onChange={(e) => setQuantidadeParcelasEdit(e.target.value)}
                        >
                          <option value="1">À vista (1x)</option>

                          {Array.from({ length: 59 }, (_, i) => i + 2).map((qtd) => (
                            <option key={qtd} value={qtd}>
                              {qtd}x
                            </option>
                          ))}
                        </select>

                        <p className="mt-1 text-xs text-texto-suave">Escolher 2 ou mais parcelas transforma esta despesa em uma compra parcelada.</p>
                      </div>

                      <div className="mb-4">
                        <label htmlFor="cartao-edit" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                          Cartão de crédito
                        </label>

                        <select
                          id="cartao-edit"
                          className={classeCampo}
                          value={cartaoIdEdit}
                          onChange={(e) => setCartaoIdEdit(e.target.value === "" ? "" : Number(e.target.value))}
                        >
                          <option value="">Selecione o cartão</option>

                          {cartoes.map((cartao) => (
                            <option key={cartao.id} value={cartao.id}>
                              {cartao.nome}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                </>
              )}

              <div className="flex justify-center gap-2">
                <Button onClick={editarTransacao} label={loadingEditar ? "Salvando..." : "Salvar"} variant="saveModal" disabled={loadingEditar} />

                <Button
                  onClick={fecharModalEditar}
                  label="Cancelar"
                  variant="cancelModal"
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
      <ModalNovaTransacao aberto={cadastroAberto} onFechar={() => setCadastroAberto(false)} onCriou={aoCriar} />
      {importacaoAberta && <ModalImportar onFechar={() => setImportacaoAberta(false)} onImportou={aoCriar} />}
    </>
  );
}
