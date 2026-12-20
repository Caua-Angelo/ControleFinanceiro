import { useEffect, useMemo, useState } from "react";

import toast from "react-hot-toast";

import { useNavigate } from "react-router-dom";

import axios from "axios";

import dayjs from "dayjs";

import "dayjs/locale/pt-br";

import customParseFormat from "dayjs/plugin/customParseFormat";

import { BarChart, XAxis, Bar, Legend, YAxis, Tooltip, ResponsiveContainer, Line } from "recharts";

import { listarTransacoes } from "../Services/TransacaoService";

import { listarComprasParceladas } from "../Services/CompraParceladaService";

import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";

import type { TransacaoResponse } from "../Types/index";

import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";

import { CustomTooltip } from "../Components/CustomTooltip";

import { Finalidade } from "../Types/Finalidade";

import { grupoDoLancamento, type GrupoLancamento } from "../theme/coresDoTipo";

import { cores } from "../theme/cores";

import { cartaoIdDaTransacao, isMesDisponivel, mesCompetenciaTransacao, mesesComLancamento, temLancamentoAposAno } from "../Utils/mesesLancamento";

import { MonthPicker, TODOS_OS_MESES } from "../Components/MonthPicker";

import nubank from "../assets/Cartoes/Cartao-Nubank.png";
import santander from "../assets/Cartoes/Cartao-Santander.png";
import bradesco from "../assets/Cartoes/Cartao-Bradesco.png";
import inter from "../assets/Cartoes/Cartao-Inter.png";
import amazonPrime from "../assets/Cartoes/Cartao-Amazon-Prime.png";
import bancoBrasil from "../assets/Cartoes/Cartao-Banco-Brasil.png";
import caixa from "../assets/Cartoes/Cartao-Caixa.png";

const CARTOES_DISPONIVEIS = [
  { nome: "Nubank", imagem: "nubank.png", src: nubank },
  { nome: "Santander", imagem: "santander.png", src: santander },
  { nome: "Bradesco", imagem: "bradesco.png", src: bradesco },
  { nome: "Inter", imagem: "inter.png", src: inter },
  { nome: "Amazon Prime", imagem: "amazon-prime.png", src: amazonPrime },
  { nome: "Banco do Brasil", imagem: "banco-do-brasil.png", src: bancoBrasil },
  { nome: "Caixa", imagem: "caixa.png", src: caixa },
];

function obterImagem(imagem: string | null | undefined) {
  if (!imagem) return undefined;

  return CARTOES_DISPONIVEIS.find((cartao) => cartao.imagem === imagem)?.src;
}

dayjs.extend(customParseFormat);

// Cor, rótulo e sinal de cada tipo de lançamento nas últimas transações.
const estilosDoLancamento: Record<GrupoLancamento, { rotulo: string; simbolo: string; sinal: string; texto: string; icone: string }> = {
  receita: { rotulo: "Entrada", simbolo: "↙", sinal: "+", texto: "text-receita", icone: "bg-receita/10 text-receita" },
  despesa: { rotulo: "Saída", simbolo: "↗", sinal: "−", texto: "text-despesa", icone: "bg-despesa/10 text-despesa" },
  investimento: { rotulo: "Investimento", simbolo: "◇", sinal: "−", texto: "text-investimento", icone: "bg-investimento/10 text-investimento" },
};

export default function RelatorioFinanceiro() {
  const navigate = useNavigate();

  const [transacoes, setTransacoes] = useState<TransacaoResponse[]>([]);

  const [comprasParceladas, setComprasParceladas] = useState<CompraParceladaResponse[]>([]);

  const [cartoes, setCartoes] = useState<CartaoResponse[]>([]);

  const filtrosSalvos = JSON.parse(localStorage.getItem("filtros-dashboard") || "{}");

  // O período sempre abre no mês corrente; só o tipo de lançamento é restaurado.
  const [mesSelecionado, setMesSelecionado] = useState<string>(() => dayjs().format("YYYY-MM"));

  const [tipoSelecionado, setTipoSelecionado] = useState<number | "todos">(filtrosSalvos.tipo ?? "todos");

  const [loading, setLoading] = useState(true);

  const [loadingFaturas, setLoadingFaturas] = useState(true);

  const [cartaoSelecionadoId, setCartaoSelecionadoId] = useState<number | null>(null);

  const [mesFaturaSelecionado, setMesFaturaSelecionado] = useState<string>(() => dayjs().format("YYYY-MM"));

  const [animando, setAnimando] = useState(false);

  const [period, setPeriod] = useState<3 | 6 | 12>(6);

  useEffect(() => {
    async function carregarDados() {
      try {
        setLoading(true);

        const [resultadoTransacoes, resultadoCompras, resultadoCartoes] = await Promise.allSettled([
          listarTransacoes(),

          listarComprasParceladas(),

          consultarCartoes(),
        ]);

        if (resultadoTransacoes.status === "fulfilled") {
          setTransacoes(resultadoTransacoes.value);
        } else {
          const error = resultadoTransacoes.reason;

          if (axios.isAxiosError(error)) {
            if (error.response?.status !== 401) toast.error("Erro ao carregar transações");
          } else {
            console.error(error);

            toast.error("Não foi possível carregar as transações");
          }
        }

        if (resultadoCompras.status === "fulfilled") {
          setComprasParceladas(resultadoCompras.value);
        } else {
          const error = resultadoCompras.reason;

          if (axios.isAxiosError(error)) {
            if (error.response?.status !== 401) toast.error("Erro ao carregar o valor da fatura");
          } else {
            console.error(error);

            toast.error("Não foi possível carregar o valor da fatura");
          }
        }

        if (resultadoCartoes.status === "fulfilled") {
          setCartoes(resultadoCartoes.value);
        } else {
          console.error(resultadoCartoes.reason);
        }
      } finally {
        setLoading(false);

        setLoadingFaturas(false);
      }
    }

    carregarDados();
  }, []);

  const transacoesFiltradas = useMemo(() => {
    let resultados = [...transacoes];

    if (mesSelecionado !== "todos") {
      resultados = resultados.filter((t) => {
        const data = dayjs(t.data);

        return data.isValid() && data.format("YYYY-MM") === mesSelecionado;
      });
    }

    if (tipoSelecionado !== "todos") {
      resultados = resultados.filter((t) => t.tipo === Number(tipoSelecionado));
    }

    return resultados;
  }, [mesSelecionado, tipoSelecionado, transacoes]);

  useEffect(() => {
    setAnimando(true);

    const timeout = setTimeout(() => setAnimando(false), 200);

    return () => clearTimeout(timeout);
  }, [mesSelecionado, tipoSelecionado]);

  useEffect(() => {
    localStorage.setItem(
      "filtros-dashboard",

      JSON.stringify({
        tipo: tipoSelecionado,
      }),
    );
  }, [tipoSelecionado]);

  const resumoPorUsuario = useMemo(() => {
    const usuariosMap = new Map<
      number,
      {
        usuarioId: number;

        usuarioNome: string;

        totalReceitas: number;

        totalDespesas: number;

        totalInvestimentos: number;

        saldoFinal: number;
      }
    >();

    transacoesFiltradas.forEach((transacao) => {
      if (!usuariosMap.has(transacao.usuarioId)) {
        usuariosMap.set(transacao.usuarioId, {
          usuarioId: transacao.usuarioId,

          usuarioNome: transacao.usuarioNome,

          totalReceitas: 0,

          totalDespesas: 0,

          totalInvestimentos: 0,

          saldoFinal: 0,
        });
      }

      const usuario = usuariosMap.get(transacao.usuarioId)!;

      const ehInvestimento = transacao.finalidadeCategoria === Finalidade.Investimento;

      if (ehInvestimento) {
        usuario.totalInvestimentos += transacao.valor;
      } else if (transacao.tipo === 1) {
        usuario.totalReceitas += transacao.valor;
      } else if (transacao.tipo === 2) {
        usuario.totalDespesas += transacao.valor;
      }

      usuario.saldoFinal = usuario.totalReceitas - usuario.totalDespesas - usuario.totalInvestimentos;
    });

    return Array.from(usuariosMap.values());
  }, [transacoesFiltradas]);

  const mesAtual = dayjs().format("YYYY-MM");

  const filtrosAtivos = mesSelecionado !== mesAtual || tipoSelecionado !== "todos";

  const limparFiltros = () => {
    setMesSelecionado(mesAtual);

    setTipoSelecionado("todos");
  };

  const totalGeralReceitas = useMemo(() => resumoPorUsuario.reduce((acc, curr) => acc + curr.totalReceitas, 0), [resumoPorUsuario]);

  const totalGeralDespesas = useMemo(() => {
    if (tipoSelecionado === 1) return 0;

    let total = 0;

    const filtrarPorMes = (data: dayjs.Dayjs) => {
      if (!data.isValid()) return false;

      if (mesSelecionado === "todos") return true;

      return data.format("YYYY-MM") === mesSelecionado;
    };

    // Transações comuns: compras no cartão contam no mês da fatura.
    transacoes.forEach((transacao) => {
      if (transacao.tipo !== 2) return;

      if (transacao.finalidadeCategoria === Finalidade.Investimento) {
        return;
      }

      const dataCompetencia = mesCompetenciaTransacao(transacao, cartoes);

      if (dataCompetencia && filtrarPorMes(dataCompetencia)) {
        total += Number(transacao.valor) || 0;
      }
    });

    // Compras parceladas.
    comprasParceladas.forEach((compra) => {
      const dados = compra as CompraParceladaResponse & {
        parcelas?: Array<{
          valor: number;
          dataVencimento?: string;
        }>;
      };

      (dados.parcelas ?? []).forEach((parcela) => {
        if (!parcela.dataVencimento) return;

        const dataVencimento = dayjs(parcela.dataVencimento);

        if (filtrarPorMes(dataVencimento)) {
          total += Number(parcela.valor) || 0;
        }
      });
    });

    return total;
  }, [transacoes, comprasParceladas, cartoes, mesSelecionado, tipoSelecionado]);

  const totalGeralInvestimentos = useMemo(() => resumoPorUsuario.reduce((acc, curr) => acc + curr.totalInvestimentos, 0), [resumoPorUsuario]);

  const saldoGeralFinal = totalGeralReceitas - totalGeralDespesas - totalGeralInvestimentos;

  const ultimasTransacoes = useMemo(
    () => [...transacoesFiltradas].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()).slice(0, 8),

    [transacoesFiltradas],
  );

  const maiorTransacaoId = useMemo(() => {
    if (ultimasTransacoes.length === 0) return null;

    return ultimasTransacoes.reduce((maior, atual) => (Math.abs(atual.valor) > Math.abs(maior.valor) ? atual : maior)).id;
  }, [ultimasTransacoes]);

  // Meses com lançamento do usuário logado (as listagens da API já vêm filtradas pelo token).
  // Enquanto os dados carregam, o conjunto fica vazio e os meses futuros ficam desabilitados.
  const mesesComLancamentos = useMemo(
    () => (loading ? new Set<string>() : mesesComLancamento(transacoes, comprasParceladas, cartoes)),
    [loading, transacoes, comprasParceladas, cartoes],
  );

  const mesDisponivel = (chave: string) => isMesDisponivel(chave, dayjs(), mesesComLancamentos);

  const permiteAnoSeguinte = (ano: number) => ano < dayjs().year() || temLancamentoAposAno(ano, mesesComLancamentos);

  const escolherMes = (valor: string) => {
    setMesSelecionado(valor);

    // A fatura acompanha o mês escolhido; "Todos os meses" não mexe nela.
    if (valor !== TODOS_OS_MESES) setMesFaturaSelecionado(valor);
  };

  const dadosPorMes = useMemo(() => {
    const mapa = new Map<string, { receita: number; despesa: number; investimento: number }>();

    const garantirMes = (data: dayjs.Dayjs) => {
      const chave = data.format("MM/YY");

      if (!mapa.has(chave)) {
        mapa.set(chave, {
          receita: 0,
          despesa: 0,
          investimento: 0,
        });
      }

      return mapa.get(chave)!;
    };

    const inicioPeriodo = dayjs()
      .subtract(period - 1, "month")
      .startOf("month");

    const fimPeriodo = dayjs().add(4, "month").endOf("month");

    // Transações comuns
    transacoes.forEach((transacao) => {
      if (tipoSelecionado !== "todos" && transacao.tipo !== Number(tipoSelecionado)) {
        return;
      }

      // Compras no cartão entram no mês da fatura.
      const dataCompetencia = mesCompetenciaTransacao(transacao, cartoes);

      if (!dataCompetencia) return;

      if (dataCompetencia.isBefore(inicioPeriodo, "month") || dataCompetencia.isAfter(fimPeriodo, "month")) {
        return;
      }

      const item = garantirMes(dataCompetencia);

      if (transacao.finalidadeCategoria === Finalidade.Investimento) {
        item.investimento += transacao.valor;
      } else if (transacao.tipo === 1) {
        item.receita += transacao.valor;
      } else if (transacao.tipo === 2) {
        item.despesa += transacao.valor;
      }
    });

    // Compras parceladas: cada parcela entra no mês do vencimento.
    comprasParceladas.forEach((compra) => {
      const dados = compra as CompraParceladaResponse & {
        parcelas?: Array<{
          valor: number;
          dataVencimento?: string;
        }>;
      };

      (dados.parcelas ?? []).forEach((parcela) => {
        if (!parcela.dataVencimento) return;

        const dataVencimento = dayjs(parcela.dataVencimento);

        if (!dataVencimento.isValid()) return;

        if (dataVencimento.isBefore(inicioPeriodo, "month") || dataVencimento.isAfter(fimPeriodo, "month")) {
          return;
        }

        garantirMes(dataVencimento).despesa += Number(parcela.valor) || 0;
      });
    });

    const dadosOrdenados = Array.from({ length: period + 4 }).map((_, indice) => {
      const data = dayjs()
        .subtract(period - 1, "month")
        .add(indice, "month");

      const chave = data.format("MM/YY");

      const valores = mapa.get(chave) ?? {
        receita: 0,
        despesa: 0,
        investimento: 0,
      };

      return {
        mes: chave,
        receita: valores.receita,
        despesa: valores.despesa,
        investimento: valores.investimento,
      };
    });

    let saldo = 0;

    return dadosOrdenados.map((item) => {
      saldo += item.receita - item.despesa - item.investimento;

      return {
        ...item,
        saldoAcumulado: saldo,
      };
    });
  }, [transacoes, comprasParceladas, cartoes, period, tipoSelecionado]);

  function formatarValor(valor: number) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  const faturasPorCartao = useMemo(() => {
    const mesSelecionado = dayjs(`${mesFaturaSelecionado}-01`);

    const inicioMes = mesSelecionado.startOf("month");

    const fimMes = mesSelecionado.endOf("month");

    const itens: Array<{
      id: number;
      valor: number;
      dataVencimento: string;
      dataCompra: string;
      descricaoCompra: string;
      origem: "parcela" | "avista";
      cartaoId: number | null;
      cartaoNome: string;
    }> = [];

    comprasParceladas.forEach((compra) => {
      const dados = compra as CompraParceladaResponse & {
        cartaoId?: number | null;

        parcelas: Array<{ id: number; valor: number; dataVencimento: string; paga: boolean }>;
      };

      const cartaoId = dados.cartaoId ?? null;

      const cartao = cartoes.find((c) => c.id === cartaoId);

      dados.parcelas

        .filter((parcela) => {
          const vencimento = dayjs(parcela.dataVencimento);

          return !parcela.paga && vencimento.isValid() && !vencimento.isBefore(inicioMes, "day") && !vencimento.isAfter(fimMes, "day");
        })

        .forEach((parcela) =>
          itens.push({
            id: parcela.id,

            valor: parcela.valor,

            dataVencimento: parcela.dataVencimento,

            dataCompra: compra.dataCompra,

            descricaoCompra: compra.descricao,

            origem: "parcela",

            cartaoId,

            cartaoNome: cartao?.nome ?? "Cartão não identificado",
          }),
        );
    });

    (transacoes as (TransacaoResponse & { cartaoId?: number | null; cartao?: { id: number; nome: string } | null })[]).forEach((transacao) => {
      const cartaoId = transacao.cartaoId ?? transacao.cartao?.id ?? null;

      if (transacao.tipo !== 2 || cartaoId == null) return;

      const dataCompra = dayjs(transacao.data);

      if (!dataCompra.isValid()) return;

      const cartao = cartoes.find((c) => c.id === cartaoId);

      const diaFechamento = cartao?.diaFechamento ?? 31;

      const mesFatura = dataCompra.date() > diaFechamento ? dataCompra.add(1, "month") : dataCompra;

      if (mesFatura.isBefore(inicioMes, "month") || mesFatura.isAfter(fimMes, "month")) return;

      itens.push({
        id: transacao.id,

        valor: transacao.valor,

        dataVencimento: mesFatura.format("YYYY-MM-DD"),

        dataCompra: transacao.data,

        descricaoCompra: transacao.descricao,

        origem: "avista",

        cartaoId,

        cartaoNome: cartao?.nome ?? transacao.cartao?.nome ?? "Cartão não identificado",
      });
    });

    return cartoes

      .map((cartao) => {
        const compras = itens.filter((item) => item.cartaoId === cartao.id);

        return {
          cartaoId: cartao.id,

          cartaoNome: cartao.nome,

          total: compras.reduce((soma, item) => soma + item.valor, 0),

          quantidade: compras.length,

          compras,
        };
      })

      .filter((fatura) => fatura.compras.length > 0);
  }, [comprasParceladas, transacoes, cartoes, mesFaturaSelecionado]);

  const historicoFaturas = useMemo(() => {
    const meses = Array.from({ length: period + 4 }, (_, indice) => {
      const dataMes = dayjs()
        .subtract(period - 1, "month")
        .add(indice, "month");

      return {
        chave: dataMes.format("YYYY-MM"),

        mes: dataMes.format("MMM/YY"),

        total: 0,
      };
    });

    const porMes = new Map(meses.map((mes) => [mes.chave, mes]));

    comprasParceladas.forEach((compra) => {
      const dados = compra as CompraParceladaResponse & {
        parcelas?: Array<{ valor: number; dataVencimento?: string; paga?: boolean }>;
      };

      (dados.parcelas ?? []).forEach((parcela) => {
        if (!parcela.dataVencimento) return;

        const vencimento = dayjs(parcela.dataVencimento);

        const mes = vencimento.isValid() ? porMes.get(vencimento.format("YYYY-MM")) : undefined;

        if (mes && !parcela.paga) mes.total += Number(parcela.valor) || 0;
      });
    });

    (
      transacoes as (TransacaoResponse & {
        cartaoId?: number | null;

        cartao?: { id: number; nome: string } | null;
      })[]
    ).forEach((transacao) => {
      if (transacao.tipo !== 2 || cartaoIdDaTransacao(transacao) == null) return;

      const dataFatura = mesCompetenciaTransacao(transacao, cartoes);

      if (!dataFatura) return;

      const mes = porMes.get(dataFatura.format("YYYY-MM"));

      if (mes) mes.total += Number(transacao.valor) || 0;
    });

    return meses.map(({ mes, total }) => ({ mes, total }));
  }, [period, comprasParceladas, transacoes, cartoes]);

  const totalFaturaAtual = useMemo(() => faturasPorCartao.reduce((total, fatura) => total + fatura.total, 0), [faturasPorCartao]);

  const quantidadeItensFatura = useMemo(() => faturasPorCartao.reduce((total, fatura) => total + fatura.quantidade, 0), [faturasPorCartao]);

  dayjs.locale("pt-br");

  const mesFatura = dayjs(`${mesFaturaSelecionado}-01`).format("MMMM [de] YYYY");

  // Se nenhum cartão foi escolhido, mostra o primeiro por padrão.
  const cartaoAtivoId = cartaoSelecionadoId ?? cartoes[0]?.id ?? null;

  return (
    <main className="min-h-full w-full overflow-x-hidden bg-oceano px-3 py-4 text-abismo sm:px-4 lg:px-6">
      <div className="mx-auto w-full max-w-400 space-y-4">
        {/* Cabeçalho, filtros e indicadores */}
        <section className="rounded-2xl border border-borda bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-texto-suave">Sua vida financeira, em perspectiva</p>
              <h1 className="text-2xl font-bold tracking-tight text-abismo">Resumo financeiro</h1>
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <div className="flex flex-col gap-1 text-[11px] font-semibold text-texto-suave">
                <span id="rotulo-periodo">Período</span>
                <MonthPicker
                  id="select-mes"
                  value={mesSelecionado}
                  onChange={escolherMes}
                  isMesDisponivel={mesDisponivel}
                  permiteAnoSeguinte={permiteAnoSeguinte}
                />
              </div>
              <label className="flex flex-col gap-1 text-[11px] font-semibold text-texto-suave">
                Tipo de lançamento
                <select
                  id="select-tipo"
                  value={tipoSelecionado}
                  onChange={(e) => setTipoSelecionado(e.target.value === "todos" ? "todos" : Number(e.target.value))}
                  className="min-w-36 rounded-lg border border-borda bg-espuma px-3 py-2 text-sm font-medium text-abismo outline-none transition focus:border-tinta focus:ring-4 focus:ring-tinta/20"
                >
                  <option value="todos">Todos os tipos</option>
                  <option value={1}>Receitas</option>
                  <option value={2}>Despesas</option>
                </select>
              </label>
              <button
                onClick={limparFiltros}
                disabled={!filtrosAtivos}
                className="rounded-lg border border-borda px-3 py-2 text-sm font-bold text-abismo transition hover:bg-espuma disabled:cursor-not-allowed disabled:opacity-40"
              >
                Limpar
              </button>
            </div>
          </div>

          {/* Indicadores */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-borda pt-4 lg:grid-cols-4">
            <article className="flex items-center gap-3 rounded-xl border border-receita/60 bg-white p-3 transition hover:shadow-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-receita/10 text-lg font-bold text-receita">↙</span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-texto-suave">Receitas</p>
                <p className="wrap-break-word text-lg font-bold tracking-tight text-receita sm:text-xl">{formatarValor(totalGeralReceitas)}</p>
              </div>
            </article>
            <article className="flex items-center gap-3 rounded-xl border border-despesa/30 bg-white p-3 transition hover:shadow-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-despesa/10 text-lg font-bold text-despesa">↗</span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-texto-suave">Despesas</p>
                <p className="wrap-break-word text-lg font-bold tracking-tight text-despesa sm:text-xl">{formatarValor(totalGeralDespesas)}</p>
              </div>
            </article>
            <article className="flex items-center gap-3 rounded-xl border border-investimento/30 bg-white p-3 transition hover:shadow-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-investimento/10 text-lg font-bold text-investimento">◇</span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-texto-suave">Investimentos</p>
                <p className="wrap-break-word text-lg font-bold tracking-tight text-investimento sm:text-xl">{formatarValor(totalGeralInvestimentos)}</p>
              </div>
            </article>
            <article className="flex items-center gap-3 rounded-xl border border-abismo bg-abismo p-3 transition hover:shadow-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-lg font-bold text-white">=</span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-white/75">Saldo final</p>
                <p
                  className={`wrap-break-word text-lg font-bold tracking-tight sm:text-xl ${saldoGeralFinal >= 0 ? "text-receita-clara" : "text-despesa-clara"}`}
                >
                  {formatarValor(saldoGeralFinal)}
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Conteúdo principal em duas colunas */}
        <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {/* Coluna esquerda: evolução + últimas transações */}
          <div className="flex min-w-0 flex-col gap-4">
            <section className="rounded-2xl border border-borda bg-white p-4 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-texto-suave">Visão de longo prazo</p>
                  <h2 className="text-lg font-bold text-abismo">Evolução financeira</h2>
                </div>
                <div className="inline-flex w-fit rounded-lg bg-espuma p-0.5" aria-label="Período do gráfico">
                  {[3, 6, 12].map((p) => (
                    <button
                      key={p}
                      onClick={() => setPeriod(p as 3 | 6 | 12)}
                      aria-pressed={period === p}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition ${period === p ? "bg-white text-abismo shadow-sm" : "text-texto-suave hover:text-abismo"}`}
                    >
                      {p} meses
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dadosPorMes} barGap={6} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                    <XAxis dataKey="mes" tickLine={false} axisLine={false} tick={{ fill: cores["texto-suave"], fontSize: 12 }} />
                    <YAxis
                      tickFormatter={(valor) => `R$ ${valor}`}
                      width={75}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: cores["texto-suave"], fontSize: 11 }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
                    <Bar dataKey="receita" name="Receitas" fill={cores.receita} radius={[5, 5, 0, 0]} />
                    <Bar dataKey="despesa" name="Despesas" fill={cores.despesa} radius={[5, 5, 0, 0]} />
                    <Bar dataKey="investimento" name="Investimentos" fill={cores.investimento} radius={[5, 5, 0, 0]} />
                    <Line
                      type="monotone"
                      dataKey="saldoAcumulado"
                      name="Saldo acumulado"
                      stroke={cores.tinta}
                      strokeWidth={3}
                      dot={{ r: 3, fill: cores.tinta }}
                      activeDot={{ r: 5 }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Transações recentes */}
            <section className="flex-1 overflow-hidden rounded-2xl border border-borda bg-white shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-borda px-4 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-receita" />
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-texto-suave">Atividade recente</p>
                  </div>
                  <h2 className="text-lg font-bold tracking-tight text-abismo">Últimas transações</h2>
                </div>

                <button
                  onClick={() => navigate("/transacao")}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-borda bg-espuma/50 px-3 py-2 text-sm font-bold text-abismo transition duration-200 hover:border-tinta hover:bg-espuma focus:outline-none focus:ring-4 focus:ring-tinta/20"
                >
                  Ver todas
                  <span>→</span>
                </button>
              </div>

              <div className="p-3 sm:p-4">
                {loading ? (
                  <div className="space-y-2">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="flex animate-pulse items-center gap-3 rounded-lg border border-borda p-3">
                        <div className="h-9 w-9 shrink-0 rounded-lg bg-borda/30" />

                        <div className="flex-1 space-y-2">
                          <div className="h-3.5 w-1/2 rounded bg-borda/30" />
                          <div className="h-3 w-1/4 rounded bg-espuma" />
                        </div>

                        <div className="h-4 w-20 rounded bg-borda/30" />
                      </div>
                    ))}
                  </div>
                ) : ultimasTransacoes.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-borda bg-espuma/30 px-4 py-6 text-center">
                    <p className="font-semibold text-abismo">Nenhuma transação encontrada</p>

                    <p className="mt-1 text-sm text-texto-suave">Não encontramos lançamentos para os filtros selecionados.</p>

                    {filtrosAtivos && (
                      <button
                        onClick={limparFiltros}
                        className="mt-3 rounded-lg px-3 py-1.5 text-sm font-bold text-abismo transition hover:bg-espuma"
                      >
                        Limpar filtros
                      </button>
                    )}
                  </div>
                ) : (
                  <div className={`space-y-2 transition-all duration-200 ${animando ? "translate-y-1 opacity-60" : "opacity-100"}`}>
                    {ultimasTransacoes.map((t) => {
                      const estilo = estilosDoLancamento[grupoDoLancamento(t.tipo, t.finalidadeCategoria)];
                      const isMaiorTransacao = t.id === maiorTransacaoId;

                      return (
                        <article
                          key={t.id}
                          className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition duration-200 hover:shadow-sm ${
                            isMaiorTransacao
                              ? "border-borda bg-espuma/40 hover:border-tinta"
                              : "border-borda bg-white hover:border-borda"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg font-bold ${
                                estilo.icone
                              }`}
                              aria-label={estilo.rotulo}
                            >
                              {estilo.simbolo}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-abismo">{t.descricao}</p>

                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-texto-suave">
                                <span>{dayjs(t.data).isValid() ? dayjs(t.data).format("DD/MM/YYYY") : t.data}</span>

                                <span className="h-1 w-1 rounded-full bg-borda" />

                                <span className={`font-medium ${estilo.texto}`}>{estilo.rotulo}</span>

                                {isMaiorTransacao && (
                                  <span className="rounded bg-borda/25 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-abismo">
                                    Maior valor
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <p className={`shrink-0 text-base font-bold tracking-tight ${estilo.texto}`}>
                            {estilo.sinal} {formatarValor(t.valor)}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Coluna direita: fatura e cartões */}
          <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-borda bg-white shadow-sm">
            {/* Cabeçalho */}
            <div className="bg-linear-to-br from-abismo to-oceano px-4 py-3 text-white">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-espuma">Cartões de crédito</p>
                  <h2 className="text-lg font-bold leading-tight">Fatura do mês</h2>
                  <p className="text-xs capitalize text-white/70">{mesFatura}</p>
                </div>

                <div className="flex items-end gap-2">
                  <label className="flex flex-col gap-1 text-[11px] font-medium text-white/80">
                    Mês da fatura
                    <input
                      type="month"
                      value={mesFaturaSelecionado}
                      onChange={(event) => setMesFaturaSelecionado(event.target.value)}
                      className="rounded-lg border border-white/30 bg-white px-2.5 py-1.5 text-sm text-abismo outline-none transition focus:ring-4 focus:ring-white/20"
                    />
                  </label>
                  <button
                    onClick={() => navigate("/transacao")}
                    className="inline-flex items-center justify-center rounded-lg bg-white px-3 py-2 text-xs font-bold text-abismo shadow-sm transition hover:bg-espuma focus:outline-none focus:ring-4 focus:ring-white/20"
                  >
                    Parceladas
                    <span className="ml-1.5">→</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-4 p-4">
              {/* Total de todos os cartões */}
              <div className="flex items-center justify-between gap-3 rounded-xl bg-espuma px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-abismo">Total gasto em todos os cartões neste mês</p>

                  <p className="wrap-break-word text-2xl font-bold tracking-tight text-despesa">
                    {loadingFaturas ? "Carregando..." : formatarValor(totalFaturaAtual)}
                  </p>
                </div>

                <p className="shrink-0 text-right text-xs text-abismo/70">
                  {loadingFaturas
                    ? "Buscando faturas..."
                    : `${quantidadeItensFatura} ${quantidadeItensFatura === 1 ? "lançamento" : "lançamentos"} neste mês`}
                </p>
              </div>

              {/* Planejamento */}
              <div>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-abismo">Fatura total por mês</h3>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-texto-suave">Planejamento</p>
                </div>
                <div className="h-36 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={historicoFaturas} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                      <XAxis dataKey="mes" tickLine={false} axisLine={false} tick={{ fill: cores["texto-suave"], fontSize: 11 }} />
                      <YAxis
                        tickFormatter={(valor) => `R$${valor}`}
                        width={62}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: cores["texto-suave"], fontSize: 11 }}
                      />
                      <Tooltip formatter={(valor) => formatarValor(Number(valor))} contentStyle={{ borderRadius: 12, borderColor: cores.borda }} />
                      <Bar dataKey="total" name="Fatura total" fill={cores.despesa} radius={[6, 6, 0, 0]} maxBarSize={36} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Seletor de cartões */}
              <div className="border-t border-borda pt-4">
                <div className="mb-2">
                  <h3 className="text-sm font-bold text-abismo">Seus cartões</h3>
                  <p className="text-xs text-texto-suave">Selecione um cartão para consultar os lançamentos da fatura.</p>
                </div>

                {cartoes.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {cartoes.map((cartao) => {
                      const selecionado = cartaoAtivoId === cartao.id;

                      const faturaCartao = faturasPorCartao.find((fatura) => fatura.cartaoId === cartao.id);

                      return (
                        <button
                          key={cartao.id}
                          type="button"
                          onClick={() => setCartaoSelecionadoId(cartao.id)}
                          className={`flex items-center gap-2.5 rounded-lg border p-2 text-left transition ${
                            selecionado
                              ? "border-receita bg-receita/15 ring-2 ring-receita/40"
                              : "border-borda bg-white hover:border-receita hover:bg-receita/10"
                          }`}
                        >
                          {obterImagem(cartao.imagem) ? (
                            <img
                              src={obterImagem(cartao.imagem)}
                              alt={`Cartão ${cartao.nome}`}
                              className="h-9 w-12 shrink-0 rounded-md object-contain"
                            />
                          ) : (
                            <div className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md bg-linear-to-br from-abismo to-oceano text-white">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                className="h-5 w-5"
                              >
                                <rect x="2" y="5" width="20" height="14" rx="2" />
                                <path d="M2 10h20" />
                              </svg>
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-abismo">{cartao.nome}</p>

                            <p className="text-xs text-texto-suave">{formatarValor(faturaCartao?.total ?? 0)}</p>
                          </div>

                          <div
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              selecionado ? "border-receita bg-receita text-abismo" : "border-borda"
                            }`}
                          >
                            {selecionado && (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                className="h-2.5 w-2.5"
                              >
                                <path d="m5 12 4 4L19 6" />
                              </svg>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-borda p-4 text-center text-sm text-texto-suave">
                    Nenhum cartão cadastrado.
                  </p>
                )}
              </div>

              {/* Lançamentos do cartão selecionado */}
              {cartaoAtivoId !== null && (
                <div className="flex min-h-0 flex-1 flex-col border-t border-borda pt-4">
                  {(() => {
                    const cartao = cartoes.find((item) => item.id === cartaoAtivoId);

                    const fatura = faturasPorCartao.find((item) => item.cartaoId === cartaoAtivoId);

                    if (!cartao) return null;

                    return (
                      <>
                        {/* Cabeçalho da fatura */}
                        <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-borda bg-espuma/50 px-3 py-2.5">
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-texto-suave">Extrato do cartão</p>

                            <h3 className="truncate text-base font-bold text-abismo">{cartao.nome}</h3>

                            <p className="text-xs text-abismo/65">
                              {loadingFaturas
                                ? "Atualizando lançamentos..."
                                : `${fatura?.compras.length ?? 0} ${fatura?.compras.length === 1 ? "lançamento" : "lançamentos"} nesta fatura`}
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-[11px] font-medium text-abismo/65">Total da fatura</p>

                            <p className="text-xl font-bold tracking-tight text-abismo">{formatarValor(fatura?.total ?? 0)}</p>
                          </div>
                        </div>

                        {/* Lista de compras */}
                        {loadingFaturas ? (
                          <div className="space-y-2">
                            {[...Array(3)].map((_, index) => (
                              <div key={index} className="flex animate-pulse items-center gap-3 rounded-lg border border-borda p-3">
                                <div className="h-8 w-8 shrink-0 rounded-lg bg-borda/30" />

                                <div className="flex-1 space-y-2">
                                  <div className="h-3.5 w-2/3 rounded bg-borda/30" />
                                  <div className="h-3 w-1/3 rounded bg-espuma" />
                                </div>

                                <div className="h-4 w-16 rounded bg-borda/30" />
                              </div>
                            ))}
                          </div>
                        ) : fatura && fatura.compras.length > 0 ? (
                          <div className="flex min-h-0 flex-1 flex-col">
                            <div className="mb-2 flex items-center justify-between px-1">
                              <p className="text-sm font-semibold text-abismo">Compras da fatura</p>

                              <p className="text-xs text-texto-suave">
                                {fatura.compras.length} {fatura.compras.length === 1 ? "compra" : "compras"}
                              </p>
                            </div>

                            <div className="relative min-h-60 flex-1">
                              <div className="absolute inset-0 space-y-1.5 overflow-y-auto pr-1">
                                {fatura.compras.map((compra) => {
                                  const isParcela = compra.origem === "parcela";

                                  return (
                                    <div
                                      key={`${compra.origem}-${compra.id}`}
                                      className="flex items-center justify-between gap-3 rounded-lg border border-borda bg-white px-3 py-2 transition duration-200 hover:border-tinta hover:bg-espuma"
                                    >
                                      <div className="flex min-w-0 items-center gap-2.5">
                                        <div className={`h-8 w-1 shrink-0 rounded-full ${isParcela ? "bg-despesa" : "bg-receita"}`} />

                                        <div className="min-w-0">
                                          <p className="truncate text-sm font-semibold text-abismo">{compra.descricaoCompra}</p>

                                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                            <span
                                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                                isParcela ? "bg-despesa/10 text-despesa" : "bg-receita/10 text-receita"
                                              }`}
                                            >
                                              {isParcela ? "Parcela" : "Compra à vista"}
                                            </span>

                                            <span className="text-xs text-texto-suave">
                                              Data da compra: {dayjs(compra.dataCompra).format("DD/MM/YYYY")}
                                            </span>
                                          </div>
                                        </div>
                                      </div>

                                      <p className="shrink-0 text-sm font-bold text-abismo">{formatarValor(compra.valor)}</p>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-lg border border-dashed border-borda bg-espuma px-4 py-6 text-center">
                            <p className="font-semibold text-abismo">Nenhuma compra encontrada</p>

                            <p className="mt-1 text-sm text-texto-suave">Não há compras pendentes neste cartão para {mesFatura}.</p>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}

              {!loadingFaturas && faturasPorCartao.length === 0 && (
                <p className="rounded-lg border border-dashed border-borda px-4 py-3 text-center text-sm text-texto-suave">
                  Nenhuma compra pendente nas faturas de {mesFatura}.
                </p>
              )}
            </div>
          </article>
        </div>

        {!loading && resumoPorUsuario.length === 0 && (
          <div className="rounded-xl border border-dashed border-borda bg-white p-4 text-center text-sm text-texto-suave">
            Não há lançamentos para os filtros selecionados.
          </div>
        )}
      </div>
    </main>
  );
}
