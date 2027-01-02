import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import dayjs from "dayjs";

import "dayjs/locale/pt-br";

import customParseFormat from "dayjs/plugin/customParseFormat";

import { useTitulo } from "../Utils/useTitulo";
import { useTelaPequena } from "../Utils/useTelaPequena";

import { Finalidade } from "../Types/Finalidade";

import { cartaoIdDaTransacao, isMesDisponivel, mesesComLancamento, temLancamentoAposAno } from "../Utils/mesesLancamento";
import type { ModeloDeTransacao } from "../Components/ModalNovaTransacao";

import { MonthPicker, TODOS_OS_MESES } from "../Components/MonthPicker";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { FaixaDoMes } from "../Components/FaixaDoMes";
import { MenuSuspenso } from "../Components/MenuSuspenso";
import { Pagina } from "../Components/Pagina";
import { AvisoDeAtualizacao } from "../Components/AvisoDeAtualizacao";
import { evolucaoPorMes } from "../Utils/evolucaoPorMes";
import {
  ateHoje,
  ateOLimite,
  MESES_AO_ABRIR,
  mesesDoPeriodo,
  montarAtalhos,
  periodoDaExpansao,
  periodoComProximo,
  periodoDaUrl,
  periodoDaLinha,
  periodoDoAtalho,
  periodoDosProventos,
  periodoFechado,
  periodoParaUrl,
  periodoTudo,
  periodoTudoAte,
  type PeriodoEvolucao,
} from "../Utils/periodoEvolucao";
import { ModalEvolucao } from "../Components/ModalEvolucao";
import { CamposDoPeriodo } from "../Components/PeriodoEvolucao";
import { SeletorPeriodo, type PeriodoEscolhivel } from "../Components/SeletorPeriodo";
import { historicoTotais, totaisDoMes } from "../Utils/historicoTotais";
import { chaveDaCompra, chaveDaTransacao, lancamentosDoMes, type LancamentoDoDia } from "../Utils/calendario";
import { AbasResumo, type AbaResumo } from "../Components/AbasResumo";
import { despesasDoPeriodo, limiteDoTotal, receitaDosLimites, somarGastos } from "../Utils/orcamento";
import { useLancamentos } from "../Utils/useLancamentos";
import { mesDeAbertura } from "../Utils/mesDeAbertura";
import { usePrimeirosPassosDispensados } from "../Utils/primeirosPassos";
import { useProximaFatura } from "../Utils/proximaFatura";
import { baixarDepois } from "../Utils/baixarDepois";
import { PERIODOS_NO_ENDERECO } from "../Utils/enderecoDasAbas";
import { useLimites } from "../Utils/useLimites";
import { comprasDasFaturas, faturasDoMes, pagamentosDoMes, somarCompras } from "../Utils/fatura";
import { ABAS_DO_RESUMO, abaDaUrl, idDaAba, idDoPainel, valorSemCentavos, type IdAbaResumo } from "../Utils/resumo";
import { CalendarioMes } from "../Components/CalendarioMes";
import { Entrada } from "../Components/Entrada";
import { FalhaAoCarregar } from "../Components/FalhaAoCarregar";
import { FiltroDeTipo, type TipoEscolhido } from "../Components/FiltroDeTipo";
import { CardDaReceita, FaixaTotais } from "../Components/FaixaTotais";
import { CardMetas } from "../Components/CardMetas";
import { TIPOS_DE_LANCAMENTO, type TipoLancamento } from "../Types/TipoLancamento";
import type { LancamentoEmEdicao } from "../Components/ModalEditarLancamento";
import { PrimeirosPassos } from "../Components/PrimeirosPassos";
import { GastosPorCategoria } from "../Components/GastosPorCategoria";
import { mesesDosInvestimentos } from "../Utils/proventos";
import { LinhaDosGastos } from "../Components/LinhaDosGastos";
import { NoCabecalho } from "../Components/LugarNoCabecalho";
import { Informacao } from "../Components/Informacao";
import { RegiaoEscura } from "../theme/RegiaoEscura";
import { valorDaDespesa, valorNosTotais } from "../Utils/valorNosTotais";

dayjs.extend(customParseFormat);

dayjs.locale("pt-br");

// O que não aparece na abertura é baixado depois dela. Os dois cards trazem a biblioteca dos gráficos de barras, que é grande.
const GestaoTransacoes = baixarDepois(async () => (await import("../Components/GestaoTransacoes")).GestaoTransacoes);
const AbaInvestimentos = baixarDepois(async () => (await import("../Components/AbaInvestimentos")).AbaInvestimentos);
const AnaliseGastos = baixarDepois(async () => (await import("../Components/AnaliseGastos")).AnaliseGastos);
const ModalNovaTransacao = baixarDepois(async () => (await import("../Components/ModalNovaTransacao")).ModalNovaTransacao);
const ModalEditarLancamento = baixarDepois(async () => (await import("../Components/ModalEditarLancamento")).ModalEditarLancamento);
const ModalImportar = baixarDepois(async () => (await import("../Components/ModalImportar")).ModalImportar);
const ModalExportar = baixarDepois(async () => (await import("../Components/ModalExportar")).ModalExportar);
const ModalLimites = baixarDepois(async () => (await import("../Components/ModalLimites")).ModalLimites);
const CardFatura = baixarDepois(async () => (await import("../Components/CardFatura")).CardFatura);
const CardEvolucao = baixarDepois(async () => (await import("../Components/CardEvolucao")).CardEvolucao);
const BAIXAR_DEPOIS = [GestaoTransacoes, AbaInvestimentos, AnaliseGastos, ModalNovaTransacao, ModalEditarLancamento, ModalImportar, ModalExportar, ModalLimites, CardFatura, CardEvolucao];
// Tempo para os cards terminarem de entrar antes de o aparelho processar o resto.
const ESPERA_DO_RESTO = 2000;

const CARREGANDO_ABA = (
  <div role="status" className="min-h-screen text-sm text-texto-suave">
    Carregando...
  </div>
);
const CARREGANDO_DADOS = <p className="min-h-screen text-sm text-texto">Carregando...</p>;

export default function RelatorioFinanceiro() {
  const navigate = useNavigate();
  const local = useLocation();

  const [parametros, setParametros] = useSearchParams();

  const aba = abaDaUrl(parametros.get("aba"));

  // Seletor Todas / À vista / Parceladas / Recorrentes da aba Transações, guardado em ?lista= (o link "Parceladas →" abre direto nele).
  const listaDaUrl = parametros.get("lista");
  const lista: TipoLancamento = TIPOS_DE_LANCAMENTO.includes(listaDaUrl as TipoLancamento) ? (listaDaUrl as TipoLancamento) : "todos";
  const trocarLista = (nova: TipoLancamento) => {
    setParametros(
      (atuais) => {
        const proximos = new URLSearchParams(atuais);
        if (nova === "todos") proximos.delete("lista");
        else proximos.set("lista", nova);
        return proximos;
      },
      { replace: true },
    );
  };
  const abrirParceladas = () =>
    setParametros((atuais) => {
      const proximos = new URLSearchParams(atuais);
      proximos.set("aba", "transacoes");
      proximos.set("lista", "parceladas");
      return proximos;
    });

  // Uma cópia só dos dados para todas as abas: depois de criar, editar ou excluir, a lista e os totais mudam juntos.
  const { transacoes, comprasParceladas, cartoes, pagamentosFatura, versao, dadosCompletos, telaCompleta, atualizando, dadosDe, falha, recarregar, atualizar, excluir, excluirCompra, excluirPagamento } = useLancamentos();
  // Só na primeira visita, até a resposta. Depois, a tela abre com os últimos dados e as buscas não escondem o que já está nela.
  const loading = telaCompleta === null;

  // Cadastro aberto pelo "+ Nova transação" da Visão geral, por um dia do calendário ou pelo "+" do menu de baixo, que avisa pelo estado do endereço.
  const [cadastroDaqui, setCadastro] = useState<{ dia?: string; modelo?: ModeloDeTransacao } | null>(null);
  const abertoPeloMenu = (local.state as { novaTransacao?: boolean } | null)?.novaTransacao === true;
  const cadastro = abertoPeloMenu ? {} : cadastroDaqui;
  const fecharCadastro = () => {
    setCadastro(null);
    if (abertoPeloMenu) navigate(local.pathname + local.search, { replace: true, state: null });
  };
  // Depois de aberta uma vez, a janela continua montada, para guardar o que a pessoa digitou.
  const [cadastroJaAberto, setCadastroJaAberto] = useState(false);
  if (cadastro && !cadastroJaAberto) setCadastroJaAberto(true);
  const [emEdicao, setEmEdicao] = useState<LancamentoEmEdicao | null>(null);
  const [importacaoAberta, setImportacaoAberta] = useState(false);
  const [limitesAbertos, setLimitesAbertos] = useState(false);
  const limites = useLimites();
  // As categorias valem mesmo se os limites falharem.
  const estadoDasCategorias = limites.categorias.length > 0 ? "pronto" : limites.estado;
  const [exportarAberto, setExportarAberto] = useState(false);

  // A troca de aba entra no histórico, para o Voltar do navegador abrir a aba anterior.
  const trocarAba = (nova: IdAbaResumo) => {
    if (nova === aba) return;
    setParametros((atuais) => {
      const proximos = new URLSearchParams(atuais);
      if (nova === "visao-geral") proximos.delete("aba");
      else proximos.set("aba", nova);
      return proximos;
    });
  };

  useTitulo(ABAS_DO_RESUMO.find(({ id }) => id === aba)!.nome);

  // Abrir a aba Transações mostra na hora o que a página já tem e busca de novo por trás.
  const naAbaTransacoes = aba === "transacoes";
  const abaTransacoesAberta = useRef(false);
  const semCategorias = limites.estado === "falhou" && limites.categorias.length === 0;
  const { tentarDeNovo } = limites;
  useEffect(() => {
    const acabouDeAbrir = naAbaTransacoes && !abaTransacoesAberta.current;
    abaTransacoesAberta.current = naAbaTransacoes;
    if (acabouDeAbrir) atualizar();
    if (acabouDeAbrir && semCategorias) tentarDeNovo();
  }, [naAbaTransacoes, semCategorias, atualizar, tentarDeNovo]);

  // Abaixo de 768px o calendário vira lista por dia.
  const telaCelular = useTelaPequena("(max-width: 767px)");

  const hoje = dayjs().format("YYYY-MM-DD");
  const mesAtual = hoje.slice(0, 7);

  // Meses com lançamento do usuário logado (as listagens da API já vêm filtradas pelo token).
  // Enquanto os dados carregam, o conjunto fica vazio e os meses futuros ficam desabilitados.
  const mesesComLancamentos = useMemo(
    () => (loading ? new Set<string>() : mesesComLancamento(transacoes, comprasParceladas, cartoes)),
    [loading, transacoes, comprasParceladas, cartoes],
  );

  const comprasNasFaturas = useMemo(() => comprasDasFaturas(transacoes, comprasParceladas, cartoes), [transacoes, comprasParceladas, cartoes]);

  // A tela abre no mês corrente ou, para quem escolheu isso no Perfil, no seguinte depois que as faturas vencem.
  const mostrarProximaFatura = useProximaFatura();
  const mesInicial = useMemo(
    () => (mostrarProximaFatura ? mesDeAbertura(comprasNasFaturas, cartoes, mesesComLancamentos, hoje) : mesAtual),
    [mostrarProximaFatura, comprasNasFaturas, cartoes, mesesComLancamentos, hoje, mesAtual],
  );

  const mesDisponivel = (chave: string) => isMesDisponivel(chave, dayjs(), mesesComLancamentos);

  // Os meses escolhidos ficam em ?mes= e ?fatura=, e continuam depois de atualizar a página. Nulos até a pessoa escolher.
  // Até os dados chegarem não dá para saber se um mês futuro tem lançamento, então ele vale.
  const mesDaUrl = (nome: "mes" | "fatura") => {
    const valor = parametros.get(nome);
    if (nome === "mes" && valor === TODOS_OS_MESES) return valor;
    return valor && /^\d{4}-(0[1-9]|1[0-2])$/.test(valor) && (loading || mesDisponivel(valor)) ? valor : null;
  };
  const mesEscolhido = mesDaUrl("mes");
  const mesFaturaEscolhido = mesDaUrl("fatura");

  // Escolher um mês ou um período não entra no histórico, para o Voltar não passar um por um.
  const guardarNoEndereco = (escolhas: Record<string, string | null>) => {
    setParametros(
      (atuais) => {
        const proximos = new URLSearchParams(atuais);
        for (const [nome, valor] of Object.entries(escolhas)) {
          if (valor === null) proximos.delete(nome);
          else proximos.set(nome, valor);
        }
        return proximos;
      },
      { replace: true },
    );
  };

  // Cada gráfico tem o próprio período, também no endereço. Nulo até a pessoa escolher, ou se não vale: fica o de abertura.
  const periodosNaUrl = PERIODOS_NO_ENDERECO.map((nome) => parametros.get(nome) ?? "").join(" ");
  const escolhidos = useMemo(() => {
    const [analise, investimentos, gastos, faturas] = periodosNaUrl.split(" ").map(periodoDaUrl);
    return { analise, investimentos, gastos, faturas };
  }, [periodosNaUrl]);
  const guardarPeriodo = (nome: (typeof PERIODOS_NO_ENDERECO)[number]) => (periodo: PeriodoEvolucao) => guardarNoEndereco({ [nome]: periodoParaUrl(periodo) });

  const mesSelecionado = mesEscolhido ?? mesInicial;
  const mesFaturaSelecionado = mesFaturaEscolhido ?? mesInicial;

  const [tipoEscolhido, setTipoEscolhido] = useState<TipoEscolhido>("todos");
  // "Cartão" são as despesas pagas com cartão. Só a Visão geral separa essas; nas outras abas vale como Despesas.
  const soCartao = tipoEscolhido === "cartao";
  const tipoSelecionado = soCartao ? 2 : tipoEscolhido;
  const transacoesDaVisao = useMemo(() => (soCartao ? transacoes.filter((t) => cartaoIdDaTransacao(t) != null) : transacoes), [soCartao, transacoes]);

  // Quem abre o site direto numa destas abas baixa o código dela junto com os dados, sem esperar por eles.
  useEffect(() => {
    if (aba === "analise") AnaliseGastos.baixar().catch(() => {});
    if (aba === "investimentos") AbaInvestimentos.baixar().catch(() => {});
  }, [aba]);

  // Depois que os dados aparecem, as outras abas e as janelas já ficam prontas. Uma falha aqui aparece ao abrir uma delas.
  useEffect(() => {
    if (loading) return;
    const espera = setTimeout(() => void Promise.all(BAIXAR_DEPOIS.map((parte) => parte.baixar())).catch(() => {}), ESPERA_DO_RESTO);
    return () => clearTimeout(espera);
  }, [loading]);

  // No celular a dica do gráfico fica cortada dentro da rolagem; lá os dados do mês tocado aparecem abaixo do gráfico.
  const telaPequena = useTelaPequena();

  const transacoesFiltradas = useMemo(() => {
    let resultados = [...transacoesDaVisao];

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
  }, [mesSelecionado, tipoSelecionado, transacoesDaVisao]);

  useEffect(() => {
    // Versões antigas guardavam o filtro de tipo aqui, e a visita seguinte abria com valores zerados.
    localStorage.removeItem("filtros-dashboard");
  }, []);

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
      const parte = valorNosTotais(transacao);

      usuario.totalInvestimentos += parte.investimento;
      usuario.totalReceitas += parte.receita;
      if (!ehInvestimento && transacao.tipo === 2) {
        usuario.totalDespesas += valorDaDespesa(transacao);
      }

      usuario.saldoFinal = usuario.totalReceitas - usuario.totalDespesas - usuario.totalInvestimentos;
    });

    return Array.from(usuariosMap.values());
  }, [transacoesFiltradas]);

  const filtrosAtivos = mesSelecionado !== mesInicial || tipoSelecionado !== "todos";

  const limparFiltros = () => {
    guardarNoEndereco({ mes: null });

    setTipoEscolhido("todos");
  };

  const totalGeralReceitas = useMemo(() => resumoPorUsuario.reduce((acc, curr) => acc + curr.totalReceitas, 0), [resumoPorUsuario]);

  // Mesma lista para o total de Despesas, os gastos por categoria e o orçamento.
  const despesasDoMes = useMemo(
    () => despesasDoPeriodo(transacoes, comprasParceladas, cartoes, mesSelecionado),
    [transacoes, comprasParceladas, cartoes, mesSelecionado],
  );

  const despesasFiltradas = useMemo(
    () => (soCartao ? despesasDoPeriodo(transacoesDaVisao, comprasParceladas, cartoes, mesSelecionado) : despesasDoMes),
    [soCartao, transacoesDaVisao, comprasParceladas, cartoes, mesSelecionado, despesasDoMes],
  );
  // Receitas e investimentos não têm despesas; as parcelas também são despesas.
  const totalGeralDespesas = tipoSelecionado === "todos" || tipoSelecionado === 2 ? somarGastos(despesasFiltradas) : 0;

  const totalGeralInvestimentos = useMemo(() => resumoPorUsuario.reduce((acc, curr) => acc + curr.totalInvestimentos, 0), [resumoPorUsuario]);

  const saldoGeralFinal = totalGeralReceitas - totalGeralDespesas - totalGeralInvestimentos;

  // As metas usam o saldo final do mês inteiro, mesmo com filtro de tipo.
  const sobraDe = useCallback(
    (mes: string) => totaisDoMes(transacoes, comprasParceladas, cartoes, "todos", mes).saldo,
    [transacoes, comprasParceladas, cartoes],
  );

  // Os limites em % usam a receita inteira do mês, mesmo com filtro de tipo. Em "Todos os meses", a janela usa o mês atual.
  const receitaParaLimites = useMemo(() => {
    const mes = mesSelecionado === TODOS_OS_MESES ? mesAtual : mesSelecionado;
    const [anterior, doMes] = historicoTotais(transacoes, comprasParceladas, cartoes, "todos", mes).slice(-2);
    return receitaDosLimites(anterior, doMes, mesAtual);
  }, [transacoes, comprasParceladas, cartoes, mesSelecionado, mesAtual]);

  const limiteDoMes =
    loading || mesSelecionado === TODOS_OS_MESES || tipoSelecionado !== "todos" ? null : limiteDoTotal(limites.limites, despesasDoMes, receitaParaLimites);

  const permiteAnoSeguinte = (ano: number) => ano < dayjs().year() || temLancamentoAposAno(ano, mesesComLancamentos);

  const escolherMes = (valor: string) => {
    // A fatura acompanha o mês escolhido; "Todos os meses" não mexe nela.
    guardarNoEndereco(valor === TODOS_OS_MESES ? { mes: valor } : { mes: valor, fatura: valor });
  };

  // Clique numa coluna do gráfico Evolução financeira: escolhe aquele mês no Período (mês futuro sem lançamento não muda nada).
  const escolherMesDoGrafico = (chave: string) => {
    if (mesDisponivel(chave)) escolherMes(chave);
  };

  const anoAtual = Number(mesAtual.slice(0, 4));
  const mesPassado = periodoFechado(1, dayjs(hoje)).ate;
  const naoComecou = "Este mês ainda não começou";
  const analiseEscolhivel: PeriodoEscolhivel = {
    id: "analise",
    periodo: useMemo(() => {
      const { analise } = escolhidos;
      return analise && ateHoje(analise.ate, dayjs(hoje)) ? analise : periodoFechado(MESES_AO_ABRIR, dayjs(hoje));
    }, [escolhidos, hoje]),
    onPeriodo: guardarPeriodo("analise"),
    atalhos: montarAtalhos((quantidade) => periodoFechado(quantidade, dayjs(hoje)), periodoTudoAte(mesPassado, mesesComLancamentos)),
    mesDisponivel: (chave) => ateHoje(chave, dayjs(hoje)),
    dicaIndisponivel: naoComecou,
    permiteAnoSeguinte: (ano) => ano < anoAtual,
  };
  const investimentosEscolhivel: PeriodoEscolhivel = {
    id: "investimentos",
    periodo: useMemo(() => {
      const { investimentos } = escolhidos;
      return investimentos && ateOLimite(investimentos.ate, dayjs(hoje)) ? investimentos : periodoDosProventos(MESES_AO_ABRIR, dayjs(hoje));
    }, [escolhidos, hoje]),
    onPeriodo: guardarPeriodo("investimentos"),
    atalhos: montarAtalhos((quantidade) => periodoDosProventos(quantidade, dayjs(hoje)), periodoTudo(mesesDosInvestimentos(transacoes, dayjs(hoje)), dayjs(hoje))),
    mesDisponivel: (chave) => ateOLimite(chave, dayjs(hoje)),
    dicaIndisponivel: "Vai até 5 anos à frente",
    permiteAnoSeguinte: (ano) => ateOLimite(`${ano + 1}-01`, dayjs(hoje)),
  };
  const comProximo = useCallback(
    (quantidade: number) => periodoComProximo(quantidade, dayjs(hoje), (chave) => isMesDisponivel(chave, dayjs(hoje), mesesComLancamentos)),
    [hoje, mesesComLancamentos],
  );
  const podeTerminarEm = useCallback(
    (chave: string) => loading || isMesDisponivel(chave, dayjs(hoje), mesesComLancamentos),
    [loading, hoje, mesesComLancamentos],
  );
  const gastosEscolhivel: PeriodoEscolhivel = {
    id: "gastos",
    periodo: useMemo(() => {
      const { gastos } = escolhidos;
      return gastos && podeTerminarEm(gastos.ate) ? gastos : comProximo(MESES_AO_ABRIR);
    }, [escolhidos, podeTerminarEm, comProximo]),
    onPeriodo: guardarPeriodo("gastos"),
    atalhos: montarAtalhos(comProximo, periodoTudoAte(comProximo(1).ate, mesesComLancamentos)),
    mesDisponivel,
    permiteAnoSeguinte,
  };
  const evolucaoLivre = {
    atalhos: montarAtalhos((quantidade) => periodoDoAtalho(quantidade, dayjs(hoje), mesDisponivel), periodoTudo(mesesComLancamentos, dayjs(hoje))),
    mesDisponivel,
    permiteAnoSeguinte,
  };
  const faturasEscolhivel: PeriodoEscolhivel = {
    ...evolucaoLivre,
    id: "faturas",
    periodo: useMemo(() => {
      const { faturas } = escolhidos;
      if (faturas && podeTerminarEm(faturas.ate)) return faturas;
      return periodoDoAtalho(MESES_AO_ABRIR, dayjs(hoje), (chave) => isMesDisponivel(chave, dayjs(hoje), mesesComLancamentos));
    }, [escolhidos, podeTerminarEm, hoje, mesesComLancamentos]),
    onPeriodo: guardarPeriodo("faturas"),
  };

  // Gráfico de evolução expandido (modal aberto pela linha dos gastos): período livre, só dele, que começa com os meses dela.
  const [periodoExpandido, setPeriodoExpandido] = useState<PeriodoEvolucao | null>(null);
  const abrirEvolucaoExpandida = () => setPeriodoExpandido(periodoDaExpansao(gastosEscolhivel.periodo, dayjs(hoje), mesDisponivel));

  const dadosExpandidos = useMemo(
    () => (periodoExpandido ? evolucaoPorMes({ transacoes: transacoesDaVisao, compras: comprasParceladas, cartoes, tipo: tipoSelecionado, ...periodoExpandido }) : []),
    [transacoesDaVisao, comprasParceladas, cartoes, tipoSelecionado, periodoExpandido],
  );

  const mesesDaLinha = gastosEscolhivel.periodo;
  const dadosPorMes = useMemo(
    () => evolucaoPorMes({ transacoes: transacoesDaVisao, compras: comprasParceladas, cartoes, tipo: tipoSelecionado, ...periodoDaLinha(mesesDaLinha, mesSelecionado, dayjs(hoje)) }),
    [transacoesDaVisao, comprasParceladas, cartoes, mesesDaLinha, mesSelecionado, tipoSelecionado, hoje],
  );

  const faturasPorCartao = useMemo(
    () => faturasDoMes(comprasNasFaturas, cartoes, mesFaturaSelecionado, pagamentosFatura),
    [comprasNasFaturas, cartoes, mesFaturaSelecionado, pagamentosFatura],
  );

  const mesesDoGraficoDeFaturas = faturasEscolhivel.periodo;
  const historicoFaturas = useMemo(
    () =>
      mesesDoPeriodo(mesesDoGraficoDeFaturas).map((chave) => ({
        chave,
        mes: dayjs(`${chave}-01`).format("MMM/YY"),
        total: somarCompras(comprasNasFaturas.filter((compra) => compra.mes === chave)),
      })),
    [mesesDoGraficoDeFaturas, comprasNasFaturas],
  );

  const totalFaturaAtual = useMemo(() => faturasPorCartao.reduce((total, fatura) => total + fatura.total, 0), [faturasPorCartao]);

  const quantidadeItensFatura = useMemo(() => faturasPorCartao.reduce((total, fatura) => total + fatura.quantidade, 0), [faturasPorCartao]);

  // Lançamentos do calendário: o filtro de tipo da barra vale aqui também; compras parceladas são despesas no cartão.
  const lancamentosCalendario = useMemo(() => {
    if (mesSelecionado === TODOS_OS_MESES) return [];
    const transacoesDoTipo = tipoSelecionado === "todos" ? transacoesDaVisao : transacoesDaVisao.filter((t) => t.tipo === Number(tipoSelecionado));
    const comprasDoTipo = tipoSelecionado === "todos" || tipoSelecionado === 2 ? comprasParceladas : [];
    return lancamentosDoMes(transacoesDoTipo, comprasDoTipo, mesSelecionado);
  }, [transacoesDaVisao, comprasParceladas, mesSelecionado, tipoSelecionado]);

  // As faturas aparecem no dia de pagar; como são despesas, somem quando a barra filtra outro tipo.
  const pagamentosCalendario = useMemo(() => {
    if (mesSelecionado === TODOS_OS_MESES || (tipoSelecionado !== "todos" && tipoSelecionado !== 2)) return [];
    return pagamentosDoMes(comprasNasFaturas, cartoes, mesSelecionado, pagamentosFatura);
  }, [comprasNasFaturas, cartoes, mesSelecionado, tipoSelecionado, pagamentosFatura]);

  const editarDoCalendario = ({ chave }: LancamentoDoDia) => {
    const transacao = transacoes.find((t) => chave === chaveDaTransacao(t.id));
    const compra = comprasParceladas.find((c) => chave === chaveDaCompra(c.id));
    if (transacao) setEmEdicao({ transacao });
    else if (compra) setEmEdicao({ compra });
  };

  // "Registrar devolução" no calendário: a nova transação já vem com a despesa e a caixa de devolução marcada, na data de hoje.
  const registrarDevolucaoDoCalendario = ({ chave }: LancamentoDoDia) => {
    const transacao = transacoes.find((t) => chave === chaveDaTransacao(t.id));
    if (!transacao) return;
    setCadastro({
      modelo: {
        descricao: transacao.descricao,
        valor: transacao.valor,
        tipo: transacao.tipo,
        categoriaId: transacao.categoriaId,
        cartaoId: cartaoIdDaTransacao(transacao),
        devolucao: true,
      },
    });
  };

  // Só com tudo carregado: uma busca que falhou não quer dizer conta vazia.
  const [guiaDispensado, dispensarGuia] = usePrimeirosPassosDispensados();
  const mostrarGuia = !guiaDispensado && telaCompleta === true && transacoes.length === 0 && comprasParceladas.length === 0;

  const { oculto } = useValoresVisiveis();

  // Explica por que a tela não abriu no mês corrente; some quando a pessoa escolhe um mês. A Análise e os Investimentos têm o próprio período.
  const escolhidoNaAba = aba === "cartoes" ? mesFaturaEscolhido : mesEscolhido;
  const temPeriodoProprio = aba === "analise" || aba === "investimentos";
  const abriuNoProximo = !temPeriodoProprio && escolhidoNaAba === null && mesInicial !== mesAtual;

  const abas: AbaResumo<IdAbaResumo>[] = ABAS_DO_RESUMO.map(({ id, nome }) => ({
    id,
    rotulo: id === "cartoes" && !loading ? `${nome} · ${valorSemCentavos(totalFaturaAtual, { oculto })}` : nome,
  }));

  const naVisaoGeral = aba === "visao-geral";

  const tentarTudo = () => {
    if (limites.estado === "falhou" || limites.dadosDe !== null) tentarDeNovo();
    return recarregar();
  };
  // Sem os dados e sem os da última visita, a tela diria que a conta está vazia: fica só o aviso da falha.
  const nadaParaMostrar =
    telaCompleta === false && (temPeriodoProprio || (aba === "cartoes" ? cartoes.length === 0 : transacoes.length === 0 && comprasParceladas.length === 0));
  const maisAcoes = (
    <MenuSuspenso
      rotulo="Mais ações"
      classeDoBotao="flex size-9 items-center justify-center rounded-lg bg-espuma text-xl leading-none font-bold text-texto transition hover:bg-borda/60"
      itens={[
        { rotulo: "Baixar Excel ou PDF", onAbrir: dadosCompletos === null ? undefined : () => setExportarAberto(true) },
        { rotulo: "Imposto de renda", para: "/imposto-de-renda" },
      ]}
    >
      <span aria-hidden="true">⋯</span>
    </MenuSuspenso>
  );
  const acoes = (
    <div className="flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => setCadastro({})}
        className="botao-cheio alvo-toque shrink-0 whitespace-nowrap rounded-lg bg-tinta px-3 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-tinta-escura focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta-clara sm:px-4"
      >
        + Nova transação
      </button>
      {maisAcoes}
    </div>
  );

  // O mês e os filtros. Na aba Cartões, o mês é escolhido no próprio card da fatura.
  const explicacaoDoMes = abriuNoProximo
    ? `As faturas de ${dayjs(hoje).format("MMMM")} já venceram, por isso o site abriu em ${dayjs(`${mesInicial}-01`).format("MMMM")}.`
    : undefined;
  const faixaDoMes = temPeriodoProprio ? (
    <FaixaDoMes className="flex xl:justify-end">
      {aba === "analise" ? (
        <SeletorPeriodo rotulo="Período da análise" painel="barra" {...analiseEscolhivel} />
      ) : (
        <SeletorPeriodo rotulo="Período dos investimentos" painel="barra" {...investimentosEscolhivel} />
      )}
    </FaixaDoMes>
  ) : aba === "cartoes" ? null : (
      <FaixaDoMes className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3 max-sm:w-full">
          <div className="flex items-center gap-1.5 max-sm:w-full sm:gap-2">
            <span id="rotulo-periodo" className="sr-only">Período</span>
            <MonthPicker
              id="select-mes"
              value={mesSelecionado}
              onChange={escolherMes}
              isMesDisponivel={mesDisponivel}
              permiteAnoSeguinte={permiteAnoSeguinte}
              centralizado
              className="botao-contorno flex min-w-40 items-center justify-between gap-1 rounded-lg border bg-espuma px-2 py-2 text-left text-sm font-medium text-texto outline-none transition focus:border-tinta focus-visible:ring-4 focus-visible:ring-tinta sm:gap-2 sm:px-3"
            />
            {explicacaoDoMes && (
              <span className="flex text-texto">
                <Informacao sobre="o mês que abriu">{explicacaoDoMes}</Informacao>
              </span>
            )}
            {filtrosAtivos && (
              <button
                type="button"
                onClick={limparFiltros}
                aria-label="Limpar filtros"
                title="Limpar filtros"
                className="alvo-toque flex size-8 shrink-0 items-center justify-center rounded-lg text-lg text-texto transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta"
              >
                <span aria-hidden="true">×</span>
              </button>
            )}
            {naVisaoGeral && telaPequena && <div className="ml-auto">{maisAcoes}</div>}
          </div>
          <FiltroDeTipo valor={naVisaoGeral ? tipoEscolhido : tipoSelecionado} onTrocar={setTipoEscolhido} comCartao={naVisaoGeral} />
        </div>
        {naVisaoGeral && !telaPequena && acoes}
      </FaixaDoMes>
  );

  const totais = { receitas: totalGeralReceitas, despesas: totalGeralDespesas, investimentos: totalGeralInvestimentos, saldo: saldoGeralFinal, filtrado: tipoSelecionado !== "todos" };

  return (
    <Pagina className="relative text-texto">
      <h1 className="sr-only text-texto">Resumo financeiro</h1>
      <AvisoDeAtualizacao atualizando={atualizando} dadosDe={dadosDe ?? limites.dadosDe} />

      {/* Abas: ficam dentro do cabeçalho do site, sobre o fundo escuro dele, também no modo claro. No celular, elas são os links do MenuDeBaixo. */}
      {!telaPequena && (
        <NoCabecalho>
          <RegiaoEscura data-testid="barra-do-resumo" className="text-texto">
            <AbasResumo abas={abas} ativa={aba} onTrocar={trocarAba} />
          </RegiaoEscura>
        </NoCabecalho>
      )}

      <div {...(!telaPequena && { role: "tabpanel", id: idDoPainel(aba), "aria-labelledby": idDaAba(aba) })} className="space-y-10">
        {faixaDoMes}
        {falha && <FalhaAoCarregar mensagem={falha} onTentar={tentarTudo} />}
        {naAbaTransacoes && semCategorias && !nadaParaMostrar && <FalhaAoCarregar mensagem="Não foi possível carregar as categorias." onTentar={tentarDeNovo} />}
        {aba === "visao-geral" && !nadaParaMostrar && (
          <>
            {mostrarGuia && (
              <Entrada carregando={loading}>
                <PrimeirosPassos
                  onDispensar={dispensarGuia}
                  passos={[
                    { id: "cartao", titulo: "Cadastre um cartão", descricao: "Para acompanhar a fatura e as compras parceladas.", feito: cartoes.length > 0, onAbrir: () => navigate("/cartao") },
                    { id: "extrato", titulo: "Importe um extrato", descricao: "Traga as transações do banco de um arquivo OFX ou CSV.", onAbrir: () => setImportacaoAberta(true) },
                    { id: "transacao", titulo: "Adicione a primeira transação", descricao: "Uma receita, uma despesa ou um investimento.", onAbrir: () => setCadastro({}) },
                    {
                      id: "limites",
                      titulo: "Defina limites de gasto",
                      descricao: "Um valor ou uma parte da receita, no total ou por categoria.",
                      feito: limites.limites.length > 0,
                      onAbrir: limites.atualizados ? () => setLimitesAbertos(true) : undefined,
                    },
                  ]}
                />
              </Entrada>
            )}
            <Entrada carregando={loading}>
              <FaixaTotais {...totais} />
            </Entrada>

            <div data-testid="grade-visao-geral" className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
              <div className="flex min-w-0 flex-col gap-10">
                <Entrada carregando={loading}>
                  <CardDaReceita
                    {...totais}
                    carregando={loading || limites.estado === "carregando"}
                    limite={limiteDoMes}
                    onDefinirLimites={limites.atualizados ? () => setLimitesAbertos(true) : undefined}
                  />
                </Entrada>
                <Entrada carregando={loading}>
                  {mesSelecionado === TODOS_OS_MESES ? (
                    <section
                      data-testid="calendario-sem-mes"
                      className="flex flex-col items-center gap-3 p-6 text-center text-sm text-texto-suave"
                    >
                      <p>Escolha um mês para ver o calendário de transações.</p>
                    </section>
                  ) : (
                    <CalendarioMes
                      key={mesSelecionado}
                      mes={mesSelecionado}
                      lancamentos={lancamentosCalendario}
                      pagamentos={pagamentosCalendario}
                      hoje={hoje}
                      modoLista={telaCelular}
                      onNovaNoDia={(dia) => setCadastro({ dia })}
                      onEditar={editarDoCalendario}
                      onRegistrarDevolucao={registrarDevolucaoDoCalendario}
                    />
                  )}
                </Entrada>
              </div>

              <div data-testid="coluna-lateral" className="flex min-w-0 flex-col gap-10 lg:border-l lg:border-borda lg:pl-10">
                <Entrada carregando={loading}>
                  <section aria-label="Gastos por mês">
                    {loading ? (
                      <div data-testid="lugar-da-linha" aria-hidden="true" className="h-49 rounded-xl bg-espuma" />
                    ) : (
                      <LinhaDosGastos
                        dados={dadosPorMes}
                        selecionado={mesSelecionado}
                        periodo={gastosEscolhivel}
                        onEscolher={escolherMesDoGrafico}
                        mesDisponivel={mesDisponivel}
                        onExpandir={abrirEvolucaoExpandida}
                      />
                    )}
                  </section>
                </Entrada>
                <Entrada carregando={loading}>
                  <GastosPorCategoria
                    mes={mesSelecionado}
                    despesas={despesasDoMes}
                    carregando={loading}
                    categorias={limites.categorias}
                    estadoDasCategorias={estadoDasCategorias}
                    limites={limites.limites}
                    limitesFalharam={limites.estado === "falhou" || (limites.dadosDe !== null && !falha)}
                    onTentarDeNovo={tentarDeNovo}
                    receita={mesSelecionado === TODOS_OS_MESES ? null : receitaParaLimites}
                  />
                </Entrada>
                <Entrada carregando={loading}>
                  <CardMetas sobraDe={sobraDe} dadosCompletos={telaCompleta} onTentarDeNovo={recarregar} />
                </Entrada>
              </div>
            </div>
          </>
        )}

        {aba === "transacoes" && !nadaParaMostrar && (
          <Entrada carregando={loading}>
            <Suspense fallback={CARREGANDO_ABA}>
              <GestaoTransacoes
                mes={mesSelecionado}
                tipo={tipoSelecionado}
                lista={lista}
                onLista={trocarLista}
                transacoes={transacoes}
                comprasParceladas={comprasParceladas}
                cartoes={cartoes}
                categorias={limites.categorias}
                carregando={loading}
                versao={versao}
                onAlterou={recarregar}
                onExcluir={excluir}
                onExcluirCompra={excluirCompra}
                pagamentosFatura={pagamentosFatura}
              />
            </Suspense>
          </Entrada>
        )}

        {aba === "cartoes" && !nadaParaMostrar && (
          <Entrada carregando={loading}>
            <Suspense fallback={CARREGANDO_ABA}>
              <CardFatura
                cartoes={cartoes}
                categorias={limites.categorias}
                faturasPorCartao={faturasPorCartao}
                historicoFaturas={historicoFaturas}
                periodoDoGrafico={faturasEscolhivel}
                mesFaturaSelecionado={mesFaturaSelecionado}
                setMesFaturaSelecionado={(fatura) => guardarNoEndereco({ fatura })}
                loadingFaturas={loading}
                totalFaturaAtual={totalFaturaAtual}
                quantidadeItensFatura={quantidadeItensFatura}
                hoje={hoje}
                onParceladas={abrirParceladas}
                onGerenciarCartoes={() => navigate("/cartao")}
                explicacaoDoMes={explicacaoDoMes}
                comprasNasFaturas={comprasNasFaturas}
                pagamentosFatura={pagamentosFatura}
                onPagamentos={recarregar}
                onExcluirPagamento={excluirPagamento}
              />
            </Suspense>
          </Entrada>
        )}

        {temPeriodoProprio && loading && CARREGANDO_DADOS}
        <Suspense fallback={CARREGANDO_DADOS}>
          {aba === "analise" && !loading && !nadaParaMostrar && (
            <AnaliseGastos
              transacoes={transacoes}
              compras={comprasParceladas}
              cartoes={cartoes}
              periodo={analiseEscolhivel.periodo}
              categorias={limites.categorias}
              estadoDasCategorias={estadoDasCategorias}
            />
          )}
          {aba === "investimentos" && !loading && !nadaParaMostrar && (
            <AbaInvestimentos transacoes={transacoes} compras={comprasParceladas} cartoes={cartoes} periodo={investimentosEscolhivel.periodo} />
          )}
        </Suspense>

        {/* A aba Transações tem a própria mensagem de lista vazia, que também considera as parceladas. */}
        {/* Um mês futuro pode ter só parcelas e compras no cartão, que contam nas despesas e não aparecem no resumo por usuário. */}
        {!loading && aba === "visao-geral" && !nadaParaMostrar && !mostrarGuia && resumoPorUsuario.length === 0 && totalGeralDespesas === 0 && (
          <div className="rounded-xl border border-dashed border-borda bg-superficie p-4 text-center text-sm text-texto-suave">
            Nenhuma transação para os filtros escolhidos.
          </div>
        )}
      </div>
      <Suspense fallback={null}>
        {cadastroJaAberto && <ModalNovaTransacao aberto={cadastro !== null} dia={cadastro?.dia} modelo={cadastro?.modelo} transacoes={transacoes} onFechar={fecharCadastro} onCriou={recarregar} />}
        {emEdicao && (
          <ModalEditarLancamento lancamento={emEdicao} categorias={limites.categorias} cartoes={cartoes} transacoes={transacoes} onFechar={() => setEmEdicao(null)} onAlterou={recarregar} />
        )}
        {importacaoAberta && <ModalImportar onFechar={() => setImportacaoAberta(false)} onImportou={recarregar} />}
        {limitesAbertos && (
          <ModalLimites
            categorias={limites.categorias}
            limites={limites.limites}
            receita={receitaParaLimites}
            onFechar={() => setLimitesAbertos(false)}
            onSalvou={(salvos) => {
              limites.trocar(salvos);
              setLimitesAbertos(false);
            }}
          />
        )}
        {exportarAberto && (
          <ModalExportar
            transacoes={transacoes}
            compras={comprasParceladas}
            cartoes={cartoes}
            mesDaTela={mesSelecionado}
            dadosCompletos={dadosCompletos === true}
            onTentarDeNovo={recarregar}
            onFechar={() => setExportarAberto(false)}
          />
        )}
      </Suspense>
      {periodoExpandido && (
        <ModalEvolucao onFechar={() => setPeriodoExpandido(null)}>
          <Suspense fallback={<div role="status" className="min-h-80 p-6 text-sm text-texto-suave">Carregando...</div>}>
          <CardEvolucao
            dadosPorMes={dadosExpandidos}
            controles={
              <CamposDoPeriodo id="evolucao" periodo={periodoExpandido} onPeriodo={setPeriodoExpandido} {...evolucaoLivre} />
            }
            mesSelecionado={mesSelecionado}
            escolherMesDoGrafico={escolherMesDoGrafico}
            mesDisponivel={mesDisponivel}
            telaPequena={telaPequena}
          />
          </Suspense>
        </ModalEvolucao>
      )}
    </Pagina>
  );
}
