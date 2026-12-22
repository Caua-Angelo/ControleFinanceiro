import { Fragment, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";

import toast from "react-hot-toast";

import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import { criarTransacao, listarTransacoes, deletarTransacao, alterarTransacao, type TransacaoRequest } from "../Services/TransacaoService";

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
import { formatarValor as formatarMoedaComum } from "../Utils/formatarValor";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import type { TipoLancamento } from "../Types/TipoLancamento";

function mensagemErroApi(error: unknown, mensagemPadrao: string) {
  if (axios.isAxiosError<{ mensagem?: unknown }>(error)) {
    const mensagem = error.response?.data?.mensagem;
    if (typeof mensagem === "string" && mensagem.trim()) return mensagem;
  }

  return mensagemPadrao;
}

import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";

import { Button, CLASSE_ACAO, CLASSE_ACAO_PERIGO } from "./Button";
import { CardSecao } from "./CardSecao";
import { IconeLista, IconeMais } from "./IconesSecao";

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
  /** Seletor Todas / À vista / Parceladas, guardado na URL pelo Resumo. */
  lista: TipoLancamento;
  onLista: (lista: TipoLancamento) => void;
  /** Avisado depois de criar, editar, excluir ou pagar parcela, para o Resumo recarregar os totais. */
  onAlterou?: () => void;
}

/** Tela única de transações (aba Transações do Resumo): lista do mês com filtros, cadastro em modal, edição, exclusão e parcelas. */
export function GestaoTransacoes({ mes, tipo: tipoDaBarra, lista: tipoLancamento, onLista: setTipoLancamento, onAlterou }: GestaoTransacoesProps) {
  const { oculto } = useValoresVisiveis();
  const [descricao, setDescricao] = useState("");

  const [valor, setValor] = useState("");

  const [tipo, setTipo] = useState<TipoTransacao | "">("");

  const [categoriaId, setCategoriaId] = useState<number | "">("");

  const [data, setData] = useState("");

  const [cartaoId, setCartaoId] = useState<number | "">("");

  const [quantidadeParcelas, setQuantidadeParcelas] = useState("1");

  const [transacoes, setTransacoes] = useState<TransacaoResponse[]>([]);

  const [comprasParceladas, setComprasParceladas] = useState<CompraParceladaResponse[]>([]);

  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);

  const [cartoes, setCartoes] = useState<CartaoResponse[]>([]);

  const [usuario, setUsuario] = useState<UsuarioLogadoResponse | null>(null);

  const [filtroDescricao, setFiltroDescricao] = useState("");

  // O tipo vem do filtro "Todos os tipos" da barra do Resumo.
  const filtroTipo: number | "" = tipoDaBarra === "todos" ? "" : tipoDaBarra;

  const [filtroCategoriaId, setFiltroCategoriaId] = useState<number | "">("");

  const [cadastroAberto, setCadastroAberto] = useState(false);

  function avisarAlteracao() {
    onAlterou?.();
  }

  const [paginaTransacoes, setPaginaTransacoes] = useState(1);
  const [paginaParceladas, setPaginaParceladas] = useState(1);
  const TRANSACOES_POR_PAGINA = 6;
  const PARCELADAS_POR_PAGINA = 3;

  const [comprasExpandidas, setComprasExpandidas] = useState<number[]>([]);

  const [parcelasProcessando, setParcelasProcessando] = useState<number[]>([]);

  const [showModal, setShowModal] = useState(false);

  const [transacaoSelecionada, setTransacaoSelecionada] = useState<TransacaoResponse | null>(null);

  const [compraParceladaSelecionada, setCompraParceladaSelecionada] = useState<CompraParceladaResponse | null>(null);

  const [descricaoEdit, setDescricaoEdit] = useState("");

  const [valorEdit, setValorEdit] = useState("");

  const [tipoEdit, setTipoEdit] = useState<TipoTransacao | "">("");

  const [categoriaIdEdit, setCategoriaIdEdit] = useState<number | "">("");

  const [dataEdit, setDataEdit] = useState("");

  const [cartaoIdEdit, setCartaoIdEdit] = useState<number | "">("");

  const [quantidadeParcelasEdit, setQuantidadeParcelasEdit] = useState("2");

  const [loadingCriar, setLoadingCriar] = useState(false);

  const [loadingEditar, setLoadingEditar] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [deletingCompraId, setDeletingCompraId] = useState<number | null>(null);

  const [tipoSelecionado, setTipoSelecionado] = useState<"" | "receita" | "despesa" | "investimento">("");

  const [formaPagamento, setFormaPagamento] = useState<"" | "dinheiro" | "cartao">("");

  const [formaPagamentoEdit, setFormaPagamentoEdit] = useState<"" | "dinheiro" | "cartao">("");

  const usaCartao = tipoSelecionado === "despesa" && formaPagamento === "cartao";

  // Despesa antiga com categoria de investimento aparece como Investimento, como nos totais do Resumo.
  function obterDescricaoTipo(tipoTransacao: number, finalidadeCategoria?: number) {
    const rotulos = { receita: "Receita", despesa: "Despesa", investimento: "Investimento" } as const;
    return rotulos[grupoDoLancamento(tipoTransacao, finalidadeCategoria)];
  }


  const ehParcelada = quantidadeParcelas !== "1" && usaCartao;

  const classeCampo =
    "w-full rounded-xl border border-borda bg-white px-3.5 py-3 text-sm text-abismo shadow-sm outline-none transition placeholder:text-texto-suave hover:border-borda focus:border-tinta focus:ring-4 focus:ring-tinta/15 disabled:cursor-not-allowed disabled:bg-espuma disabled:text-texto-suave";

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

      toast.error("Erro ao carregar os dados financeiros.");
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  const categoriasFiltradas = (Array.isArray(categorias) ? categorias : []).filter((categoria) => {
    if (tipoSelecionado === "receita") return categoria.finalidade === Finalidade.Receita;

    if (tipoSelecionado === "despesa") return categoria.finalidade === Finalidade.Despesa;

    if (tipoSelecionado === "investimento") return categoria.finalidade === Finalidade.Investimento;

    return false;
  });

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

  async function listarTodasTransacoes() {
    const dados = await listarTransacoes();

    setTransacoes(dados);
  }

  async function listarTodasComprasParceladas() {
    const dados = await listarComprasParceladas();

    setComprasParceladas(dados);
  }

  async function CriarTransacao() {
    if (!descricao.trim() || valor === "" || tipo === "" || !data) {
      toast.error("Preencha todos os campos obrigatórios.");

      return;
    }

    if (tipoSelecionado === "despesa" && formaPagamento === "") {
      toast.error("Selecione a forma de pagamento da despesa.");

      return;
    }

    if (!usuario?.id) {
      toast.error("Usuário não encontrado.");

      return;
    }

    const valorNumerico = Number(valor.replace(",", "."));

    if (ehParcelada && data > dayjs().format("YYYY-MM-DD")) {
      toast.error("A data da compra parcelada não pode ser futura.");
      return;
    }

    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      toast.error("Informe um valor válido.");

      return;
    }

    if (Number(tipo) !== 2) {
      if (ehParcelada) {
        toast.error("Receitas não podem ser cadastradas como compras parceladas.");

        return;
      }

      if (categoriaId === "") {
        toast.error("Selecione uma categoria.");

        return;
      }
    }

    if (Number(tipo) === 2 && usaCartao && cartaoId === "") {
      toast.error("Selecione um cartão para registrar a despesa.");

      return;
    }

    if (ehParcelada && categoriaId === "") {
      toast.error("Selecione uma categoria para a compra parcelada.");

      return;
    }

    try {
      setLoadingCriar(true);

      const dataFormatada = dayjs(data).format("YYYY-MM-DD");

      if (ehParcelada) {
        await criarCompraParcelada({
          descricao: descricao.trim(),

          valorTotal: valorNumerico,

          quantidadeParcelas: Number(quantidadeParcelas),

          dataCompra: dataFormatada,

          cartaoId: Number(cartaoId),

          categoriaId: Number(categoriaId),
        });

        await listarTodasComprasParceladas();

        toast.success("Compra parcelada cadastrada com sucesso!");
        setCadastroAberto(false);

        avisarAlteracao();
      } else {
        if (categoriaId === "") {
          toast.error("Selecione uma categoria.");

          return;
        }

        const payload: TransacaoRequest = {
          descricao: descricao.trim(),

          valor: valorNumerico,

          tipo,

          categoriaId: Number(categoriaId),

          data: dataFormatada,

          usuarioId: usuario.id,

          cartaoId: Number(tipo) === 2 && usaCartao && cartaoId !== "" ? Number(cartaoId) : null,
        };

        await criarTransacao(payload);

        await listarTodasTransacoes();

        toast.success("Transação cadastrada com sucesso!");
        setCadastroAberto(false);

        avisarAlteracao();
      }

      setDescricao("");

      setValor("");

      setTipo("");

      setTipoSelecionado("");

      setFormaPagamento("");

      setCategoriaId("");

      setData("");

      setCartaoId("");

      setQuantidadeParcelas("1");
    } catch (error) {
      console.error(error);

      toast.error(mensagemErroApi(error, "Não foi possível cadastrar o lançamento."));
    } finally {
      setLoadingCriar(false);
    }
  }

  async function DeletarTransacao(id: number) {
    if (!window.confirm("Tem certeza que deseja excluir esta transação?")) return;

    try {
      setDeletingId(id);

      await deletarTransacao(id);

      await listarTodasTransacoes();

      toast.success("Transação excluída com sucesso!");

      avisarAlteracao();
    } catch (error) {
      console.error(error);

      toast.error("Erro ao excluir transação.");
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

      toast.error("Erro ao excluir compra parcelada.");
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

      toast.error("Não foi possível atualizar a parcela.");
    } finally {
      setParcelasProcessando((prev) => prev.filter((id) => id !== parcelaId));
    }
  }

  function alternarExpansao(compraId: number) {
    setComprasExpandidas((prev) => (prev.includes(compraId) ? prev.filter((id) => id !== compraId) : [...prev, compraId]));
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

    setCategoriaIdEdit(compra.categoriaId);

    setDescricaoEdit(compra.descricao);

    setValorEdit(compra.valorTotal.toFixed(2).replace(".", ","));

    setDataEdit(compra.dataCompra.split("T")[0]);

    setCartaoIdEdit(compra.cartaoId);

    setFormaPagamentoEdit("cartao");

    setQuantidadeParcelasEdit(String(compra.quantidadeParcelas));

    setShowModal(true);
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

        toast.error("Erro ao atualizar compra parcelada.");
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

  // A lista e as compras parceladas respeitam o olhinho; as prévias do formulário mostram sempre o que se digita.
  function formatarValor(valor: number, tipo: number) {
    const sinal = tipo === 1 ? "+ " : "- ";
    return sinal + formatarMoedaComum(valor, { oculto });
  }

  function formatarMoeda(valor: number, opcoes: { oculto?: boolean } = { oculto }) {
    return formatarMoedaComum(valor, opcoes);
  }

  function formatarData(dataISO: string) {
    const [ano, mes, dia] = dataISO.split("T")[0].split("-");

    return `${dia}/${mes}/${ano}`;
  }

  function obterNomeCartao(transacao: TransacaoResponse) {
    const transacaoComCartao = transacao as TransacaoComCartao;

    if (transacaoComCartao.cartao?.nome) {
      return transacaoComCartao.cartao.nome;
    }

    const id = transacaoComCartao.cartaoId;

    if (id == null) return "Nenhum";

    return cartoes.find((cartao) => cartao.id === id)?.nome ?? "Cartão";
  }

  const transacoesFiltradas = transacoes.filter((t) => {
    if (tipoLancamento === "parceladas") return false;

    if (mes !== "todos" && dayjs(t.data).format("YYYY-MM") !== mes) return false;

    if (filtroDescricao && !t.descricao.toLowerCase().includes(filtroDescricao.toLowerCase())) {
      return false;
    }

    if (filtroTipo !== "" && t.tipo !== Number(filtroTipo)) return false;

    if (filtroCategoriaId !== "" && t.categoriaId !== Number(filtroCategoriaId)) {
      return false;
    }

    return true;
  });

  const comprasParceladasFiltradas = comprasParceladas.filter((compra) => {
    if (tipoLancamento === "normais") return false;

    // Compra parcelada entra no mês em que alguma parcela vence.
    if (mes !== "todos" && !compra.parcelas.some((parcela) => dayjs(parcela.dataVencimento).format("YYYY-MM") === mes)) return false;

    if (filtroDescricao && !compra.descricao.toLowerCase().includes(filtroDescricao.toLowerCase())) {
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
  const transacoesPaginadas = transacoesOrdenadas.slice((paginaTransacoes - 1) * TRANSACOES_POR_PAGINA, paginaTransacoes * TRANSACOES_POR_PAGINA);
  const comprasParceladasPaginadas = comprasParceladasOrdenadas.slice(
    (paginaParceladas - 1) * PARCELADAS_POR_PAGINA,
    paginaParceladas * PARCELADAS_POR_PAGINA,
  );

  useEffect(() => {
    setPaginaTransacoes(1);
    setPaginaParceladas(1);
  }, [filtroDescricao, filtroTipo, filtroCategoriaId, tipoLancamento, mes]);

  useEffect(() => {
    setPaginaTransacoes((pagina) => Math.min(pagina, Math.max(1, totalPaginasTransacoes)));
  }, [totalPaginasTransacoes]);

  useEffect(() => {
    setPaginaParceladas((pagina) => Math.min(pagina, Math.max(1, totalPaginasParceladas)));
  }, [totalPaginasParceladas]);

  const nomeDoMes = mes === "todos" ? "Todos os meses" : dayjs(`${mes}-01`).locale("pt-br").format("MMMM [de] YYYY");

  const totalParcelasPagas = comprasParceladas.reduce((total, compra) => total + compra.parcelas.filter((parcela) => parcela.paga).length, 0);

  const totalParcelas = comprasParceladas.reduce((total, compra) => total + compra.parcelas.length, 0);

  return (
    <>
      {/* LISTAGEM UNIFICADA */}

      <CardSecao
        sobretitulo="Atividade do mês"
        titulo="Transações"
        icone={<IconeLista />}
        descricao={<span className="inline-block first-letter:uppercase">{nomeDoMes}</span>}
        acoes={
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-fit rounded-full bg-espuma px-3 py-1.5 text-xs font-semibold text-texto-suave">
              {transacoesFiltradas.length + comprasParceladasFiltradas.length} resultado(s)
            </span>
            <button
              type="button"
              onClick={() => setCadastroAberto(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-tinta px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-tinta-escura focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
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
          ].map((aba) => (
            <button
              key={aba.value}
              type="button"
              aria-pressed={tipoLancamento === aba.value}
              onClick={() => setTipoLancamento(aba.value as TipoLancamento)}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tinta/20 ${
                tipoLancamento === aba.value ? "bg-tinta text-white" : "bg-espuma text-abismo hover:bg-borda"
              }`}
            >
              {aba.label}
            </button>
          ))}
        </div>

        <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-texto-suave">
          <img src={filtro} alt="Filtros" className="w-5 h-5 mr-2" />
          Filtros
        </div>

        <div className="mb-6 grid grid-cols-1 items-end gap-4 rounded-2xl bg-espuma/80 p-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-texto-suave">Descrição</label>

            <input
              className={classeCampo}
              value={filtroDescricao}
              onChange={(e) => setFiltroDescricao(e.target.value)}
              placeholder="Buscar por descrição"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-texto-suave">Categoria</label>

            <select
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
            className="rounded-xl border border-borda bg-white px-4 py-3 text-sm font-semibold text-texto-suave transition hover:border-borda hover:bg-espuma focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tinta/20"
            onClick={() => {
              setFiltroDescricao("");

              setFiltroCategoriaId("");
            }}
          >
            Limpar filtros
          </button>
        </div>

        {/* TRANSAÇÕES COMUNS */}

        {transacoesPaginadas.map((t, index) => (
          <Fragment key={`transacao-${t.id}`}>
            <div
              className={`hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_1fr_180px] items-center gap-3 rounded-xl border border-borda px-4 py-4 mb-2 transition-colors ${
                index % 2 === 0 ? "bg-white" : "bg-espuma"
              } hover:bg-tinta/5`}
            >
              <div className="font-medium text-abismo wrap-break-word">{t.descricao}</div>

              <div className={`font-semibold ${classeTextoDoTipo(t.tipo, t.finalidadeCategoria)}`}>{formatarValor(t.valor, t.tipo)}</div>

              <div>{formatarData(t.data)}</div>

              <div>{obterDescricaoTipo(t.tipo, t.finalidadeCategoria)}</div>

              <div className="min-w-0 truncate" title={obterNomeCartao(t)} data-testid="celula-cartao">
                {obterNomeCartao(t)}
              </div>

              <div className="flex justify-start gap-2">
                <Button onClick={() => abrirModalEditar(t)} label="Editar" variant="acao" icone="editar" disabled={loadingEditar} />

                <Button
                  onClick={() => DeletarTransacao(t.id)}
                  label={deletingId === t.id ? "Excluindo..." : "Excluir"}
                  variant="acaoPerigo"
                  icone="excluir"
                  disabled={deletingId === t.id}
                />
              </div>
            </div>

            <div className="mb-3 rounded-2xl border border-borda bg-white p-4 shadow-sm transition-shadow hover:shadow-md md:hidden">
              <div className="font-semibold text-lg text-abismo mb-3">{t.descricao}</div>

              <div className="space-y-2 text-abismo">
                <div className="flex justify-between gap-4">
                  <span>Valor</span>

                  <span className={`font-semibold ${classeTextoDoTipo(t.tipo, t.finalidadeCategoria)}`}>{formatarValor(t.valor, t.tipo)}</span>
                </div>

                <div className="flex justify-between gap-4">
                  <span>Data</span>

                  <span>{formatarData(t.data)}</span>
                </div>

                <div className="flex justify-between gap-4">
                  <span>Tipo</span>

                  <span>{obterDescricaoTipo(t.tipo, t.finalidadeCategoria)}</span>
                </div>

                <div className="flex justify-between gap-4">
                  <span>Cartão</span>

                  <span className="min-w-0 text-right">{obterNomeCartao(t)}</span>
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <Button onClick={() => abrirModalEditar(t)} label="Editar" variant="acao" icone="editar" disabled={loadingEditar} />

                <Button
                  onClick={() => DeletarTransacao(t.id)}
                  label={deletingId === t.id ? "Excluindo..." : "Excluir"}
                  variant="acaoPerigo"
                  icone="excluir"
                  disabled={deletingId === t.id}
                />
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
                onClick={() => setPaginaTransacoes((p) => Math.max(1, p - 1))}
                disabled={paginaTransacoes === 1}
                className="rounded-lg border border-borda px-3 py-2 text-sm font-semibold text-abismo hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Anterior
              </button>
              <span className="min-w-20 text-center text-sm text-texto-suave">
                Página {paginaTransacoes} de {Math.max(1, totalPaginasTransacoes)}
              </span>
              <button
                type="button"
                onClick={() => setPaginaTransacoes((p) => Math.min(Math.max(1, totalPaginasTransacoes), p + 1))}
                disabled={paginaTransacoes >= totalPaginasTransacoes}
                className="rounded-lg border border-borda px-3 py-2 text-sm font-semibold text-abismo hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Próxima
              </button>
            </div>
          </div>
        )}

        {/* COMPRAS PARCELADAS */}

        {comprasParceladasPaginadas.map((compra) => {
          const expandida = comprasExpandidas.includes(compra.id);

          const pagas = compra.parcelas.filter((parcela) => parcela.paga).length;

          const valorEmAberto = compra.parcelas.filter((parcela) => !parcela.paga).reduce((total, parcela) => total + parcela.valor, 0);

          const cartao = cartoes.find((c) => c.id === compra.cartaoId);

          return (
            <article
              key={`compra-${compra.id}`}
              className="mb-4 overflow-hidden rounded-2xl border border-borda bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-lg text-abismo wrap-break-word">{compra.descricao}</h3>

                      <span className="rounded-full bg-espuma px-3 py-1 text-xs font-semibold text-abismo">Compra parcelada</span>
                    </div>

                    <p className="mt-1 text-sm text-texto-suave">
                      Compra em {formatarData(compra.dataCompra)} · {cartao?.nome ?? "Cartão"}
                    </p>
                  </div>

                  <div className="text-left md:text-right">
                    <p className="font-semibold text-lg text-abismo">{formatarMoeda(compra.valorTotal)}</p>

                    <p className="text-sm text-texto-suave">
                      {compra.quantidadeParcelas} parcelas de aproximadamente {formatarMoeda(compra.valorTotal / compra.quantidadeParcelas)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div className="rounded-xl border border-borda bg-espuma p-4">
                    <p className="text-texto-suave">Parcelas pagas</p>

                    <p className="font-semibold text-abismo">
                      {pagas} de {compra.parcelas.length}
                    </p>
                  </div>

                  <div className="rounded-xl border border-borda bg-espuma p-4">
                    <p className="text-texto-suave">Parcelas em aberto</p>

                    <p className="font-semibold text-abismo">{compra.parcelas.length - pagas}</p>
                  </div>

                  <div className="rounded-xl border border-borda bg-espuma p-4">
                    <p className="text-texto-suave">Saldo em aberto</p>

                    <p className="font-semibold text-abismo">{formatarMoeda(valorEmAberto)}</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-borda pt-4">
                  <button
                    type="button"
                    onClick={() => abrirModalEditarCompra(compra)}
                    disabled={loadingEditar || compra.parcelas.some((parcela) => parcela.paga)}
                    className={CLASSE_ACAO}
                    title={compra.parcelas.some((parcela) => parcela.paga) ? "Não é possível editar uma compra com parcelas pagas" : "Editar compra"}
                  >
                    Editar compra
                  </button>

                  <button
                    type="button"
                    onClick={() => alternarExpansao(compra.id)}
                    className={CLASSE_ACAO}
                  >
                    {expandida ? "Ocultar parcelas" : "Ver parcelas"}
                  </button>

                  <button
                    type="button"
                    onClick={() => excluirCompraParcelada(compra)}
                    disabled={deletingCompraId === compra.id}
                    className={CLASSE_ACAO_PERIGO}
                  >
                    {deletingCompraId === compra.id ? "Excluindo..." : "Excluir compra"}
                  </button>
                </div>
              </div>

              {expandida && (
                <div className="border-t border-borda bg-espuma/80 p-4 sm:p-5">
                  <h4 className="font-semibold text-abismo mb-3">Parcelas</h4>

                  <div className="space-y-2">
                    {compra.parcelas

                      .slice()

                      .sort((a, b) => a.numero - b.numero)

                      .map((parcela) => (
                        <div
                          key={parcela.id}
                          className="flex flex-col gap-3 rounded-xl border border-borda bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="font-medium text-abismo">
                              Parcela {parcela.numero}/{compra.quantidadeParcelas}
                            </p>

                            <p className="text-sm text-texto-suave">Vencimento: {formatarData(parcela.dataVencimento)}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-semibold text-abismo">{formatarMoeda(parcela.valor)}</span>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                parcela.paga ? "bg-receita/10 text-receita" : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {parcela.paga ? "Paga" : "Em aberto"}
                            </span>

                            <button
                              type="button"
                              disabled={parcelasProcessando.includes(parcela.id)}
                              onClick={() => alternarPagamento(parcela.id, parcela.paga)}
                              className={`rounded-lg px-3 py-2 text-sm font-medium text-white disabled:opacity-60 ${
                                parcela.paga ? "bg-tinta hover:bg-tinta-escura" : "bg-abismo hover:bg-oceano"
                              }`}
                            >
                              {parcelasProcessando.includes(parcela.id) ? "Salvando..." : parcela.paga ? "Reabrir parcela" : "Marcar como paga"}
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}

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
                onClick={() => setPaginaParceladas((p) => Math.max(1, p - 1))}
                disabled={paginaParceladas === 1}
                className="rounded-lg border border-borda px-3 py-2 text-sm font-semibold text-abismo hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Anterior
              </button>
              <span className="min-w-20 text-center text-sm text-texto-suave">
                Página {paginaParceladas} de {Math.max(1, totalPaginasParceladas)}
              </span>
              <button
                type="button"
                onClick={() => setPaginaParceladas((p) => Math.min(Math.max(1, totalPaginasParceladas), p + 1))}
                disabled={paginaParceladas >= totalPaginasParceladas}
                className="rounded-lg border border-borda px-3 py-2 text-sm font-semibold text-abismo hover:bg-tinta/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Próxima
              </button>
            </div>
          </div>
        )}

        {transacoesFiltradas.length === 0 && comprasParceladasFiltradas.length === 0 && (
          <div className="rounded-2xl border border-dashed border-borda bg-espuma px-5 py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-espuma text-tinta">
              <span className="text-xl">⌕</span>
            </div>

            <p className="font-semibold text-texto-suave">Nenhum lançamento encontrado</p>

            <p className="mt-1 text-sm text-texto-suave">Tente ajustar os filtros ou cadastre uma nova transação.</p>
          </div>
        )}

        {comprasParceladas.length > 0 && tipoLancamento !== "normais" && (
          <p className="mt-4 text-sm text-texto-suave">
            Progresso geral das parcelas: {totalParcelasPagas} de {totalParcelas} pagas.
          </p>
        )}
      </CardSecao>

      {/* MODAL DE EDIÇÃO */}

      {showModal &&
        (transacaoSelecionada || compraParceladaSelecionada) &&
        createPortal(
          <div className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 backdrop-blur-sm sm:p-5">
            <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/60 bg-white p-5 shadow-2xl sm:p-7">
              <h2 className="mb-2 text-2xl font-bold tracking-tight text-abismo">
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
                              ? "border-tinta bg-espuma text-abismo ring-2 ring-tinta/20"
                              : "border-borda bg-white text-texto-suave hover:border-borda"
                          }`}
                        >
                          Dinheiro / Débito / Pix
                        </button>

                        <button
                          type="button"
                          onClick={() => setFormaPagamentoEdit("cartao")}
                          className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                            formaPagamentoEdit === "cartao"
                              ? "border-tinta bg-espuma text-abismo ring-2 ring-tinta/20"
                              : "border-borda bg-white text-texto-suave hover:border-borda"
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
                  onClick={() => {
                    setShowModal(false);

                    setTransacaoSelecionada(null);

                    setCompraParceladaSelecionada(null);
                  }}
                  label="Cancelar"
                  variant="cancelModal"
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
      {/* CADASTRO EM MODAL ("+ Nova transação") */}

      {cadastroAberto &&
        createPortal(
          <div
            data-testid="modal-cadastro"
            role="dialog"
            aria-modal="true"
            aria-label="Nova transação"
            onKeyDown={(evento) => {
              if (evento.key === "Escape") setCadastroAberto(false);
            }}
            className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 backdrop-blur-sm sm:p-5"
          >
            <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl">
              <button
                type="button"
                aria-label="Fechar cadastro"
                onClick={() => setCadastroAberto(false)}
                className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-abismo"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>

      <CardSecao
        sobretitulo="Lançamentos"
        titulo="Adicionar transação"
        variante="formulario"
        icone={<IconeMais />}
        descricao="Registre receitas, despesas e compras parceladas."
      >

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="descricao" className="mb-2 block text-sm font-semibold text-texto-suave">
              Descrição
            </label>

            <input id="descricao" className={classeCampo} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
          </div>

          <div>
            <label htmlFor="valor" className="mb-2 block text-sm font-semibold text-texto-suave">
              Valor total
            </label>

            <input
              id="valor"
              inputMode="decimal"
              className={classeCampo}
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="Ex.: 1200,00"
            />
          </div>

          <div>
            <label htmlFor="data" className="mb-2 block text-sm font-semibold text-texto-suave">
              Data da compra/transação
            </label>

            <input id="data" type="date" max={ehParcelada ? dayjs().format("YYYY-MM-DD") : undefined} className={classeCampo} value={data} onChange={(e) => setData(e.target.value)} />
          </div>

          <div>
            <label htmlFor="tipo" className="mb-2 block text-sm font-semibold text-texto-suave">
              Tipo
            </label>

            <select
              id="tipo"
              className={classeCampo}
              value={tipoSelecionado}
              onChange={(e) => {
                const novoTipo = e.target.value as typeof tipoSelecionado;

                setTipoSelecionado(novoTipo);

                setFormaPagamento("");

                setTipo(
                  novoTipo === "receita"
                    ? TipoTransacao.Receita
                    : novoTipo === "despesa"
                      ? TipoTransacao.Despesa
                      : novoTipo === "investimento"
                        ? TipoTransacao.Investimento
                        : "",
                );

                setCategoriaId("");

                if (novoTipo !== "despesa") {
                  setCartaoId("");

                  setQuantidadeParcelas("1");
                }
              }}
            >
              <option value="">Selecione</option>

              <option value="receita">Receita</option>

              <option value="despesa">Despesa</option>

              <option value="investimento">Investimento</option>
            </select>
          </div>

          {tipoSelecionado === "despesa" && (
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-texto-suave">Como você pagou?</label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFormaPagamento("dinheiro");

                    setCartaoId("");

                    setQuantidadeParcelas("1");
                  }}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    formaPagamento === "dinheiro"
                      ? "border-tinta bg-espuma text-abismo ring-2 ring-tinta/20"
                      : "border-borda bg-white text-texto-suave hover:border-borda"
                  }`}
                >
                  Dinheiro / Débito / Pix
                </button>

                <button
                  type="button"
                  onClick={() => setFormaPagamento("cartao")}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    formaPagamento === "cartao"
                      ? "border-tinta bg-espuma text-abismo ring-2 ring-tinta/20"
                      : "border-borda bg-white text-texto-suave hover:border-borda"
                  }`}
                >
                  Cartão de crédito
                </button>
              </div>
            </div>
          )}

          {tipo === 2 && usaCartao && (
            <div>
              <label htmlFor="parcelas" className="mb-2 block text-sm font-semibold text-texto-suave">
                Parcelas
              </label>

              <select id="parcelas" className={classeCampo} value={quantidadeParcelas} onChange={(e) => setQuantidadeParcelas(e.target.value)}>
                <option value="1">À vista</option>

                {Array.from({ length: 19 }, (_, i) => i + 2).map((qtd) => (
                  <option key={qtd} value={qtd}>
                    {qtd}x
                  </option>
                ))}
              </select>
            </div>
          )}

          {tipo !== 2 && (
            <div>
              <label htmlFor="categoria" className="mb-2 block text-sm font-semibold text-texto-suave">
                Categoria
              </label>

              <select
                id="categoria"
                className={classeCampo}
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value === "" ? "" : Number(e.target.value))}
              >
                <option value="">Selecione</option>

                {categoriasFiltradas.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.descricao}
                  </option>
                ))}
              </select>
            </div>
          )}

          {tipo === 2 && (
            <>
              <div>
                <label htmlFor="categoria" className="mb-2 block text-sm font-semibold text-texto-suave">
                  Categoria
                </label>

                <select
                  id="categoria"
                  className={classeCampo}
                  value={categoriaId}
                  onChange={(e) => setCategoriaId(e.target.value === "" ? "" : Number(e.target.value))}
                >
                  <option value="">Selecione uma categoria</option>

                  {categoriasFiltradas.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.descricao}
                    </option>
                  ))}
                </select>
              </div>

              {usaCartao && (
                <div>
                  <label htmlFor="cartao" className="mb-2 block text-sm font-semibold text-texto-suave">
                    Cartão de crédito
                  </label>

                  <select
                    id="cartao"
                    className={classeCampo}
                    value={cartaoId}
                    onChange={(e) => setCartaoId(e.target.value === "" ? "" : Number(e.target.value))}
                  >
                    <option value="">Selecione o cartão</option>

                    {cartoes.map((cartao) => (
                      <option key={cartao.id} value={cartao.id}>
                        {cartao.nome}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          {ehParcelada && tipo === 2 && valor !== "" && Number(valor.replace(",", ".")) > 0 && (
            <div className="md:col-span-2 rounded-2xl border border-borda bg-linear-to-br from-espuma to-white p-5">
              <p className="font-semibold text-abismo">Resumo do parcelamento</p>

              <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <span className="rounded-xl bg-white px-3 py-3 text-texto-suave shadow-sm">
                  Valor total<strong className="mt-1 block text-lg text-abismo">{formatarMoeda(Number(valor.replace(",", ".")), { oculto: false })}</strong>
                </span>

                <span className="rounded-xl bg-white px-3 py-3 text-texto-suave shadow-sm">
                  Valor aproximado por parcela
                  <strong className="mt-1 block text-lg text-abismo">
                    {formatarMoeda(Number(valor.replace(",", ".")) / Number(quantidadeParcelas), { oculto: false })}
                  </strong>
                </span>
              </div>

              <p className="text-xs text-texto-suave mt-2">
                O valor exato de cada parcela será calculado pelo back-end, com os centavos distribuídos corretamente.
              </p>
            </div>
          )}

          <div className="md:col-span-2 border-t border-borda pt-5">
            <Button
              onClick={CriarTransacao}
              label={loadingCriar ? "Salvando..." : ehParcelada && tipo === 2 ? "Criar Compra Parcelada" : "Criar Transação"}
              variant="primary"
              disabled={loadingCriar}
            />
          </div>
        </div>
      </CardSecao>

            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
