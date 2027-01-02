import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { linhasDoRelatorio, periodosDoRelatorio, somar, type DadosDoResumo } from "./relatorio";

interface Limites {
  /** Vendas de ações no mês até este valor têm lucro isento. */
  vendasNoMes: number;
  /** O mesmo para criptomoedas. */
  criptoNoMes: number;
  /** Vendas em bolsa no ano acima deste valor obrigam a declarar. */
  vendasNoAno: number;
  /** Desconto máximo de educação por pessoa no ano. */
  educacao: number;
}

/**
 * Limites da Receita por ano dos lançamentos (2025 é a declaração de 2026). Conferidos em 25/12/2026.
 * Quando saírem as regras de uma declaração nova, incluir o ano aqui.
 */
const LIMITES: Record<number, Limites> = {
  2025: { vendasNoMes: 20_000, criptoNoMes: 35_000, vendasNoAno: 40_000, educacao: 3_561.5 },
};

export type GrupoDedutivel = "Saúde" | "Educação";

export interface GastoDedutivel {
  chave: string;
  grupo: GrupoDedutivel;
  descricao: string;
  /** Data da compra ou do vencimento da parcela ("YYYY-MM-DD"). */
  data: string;
  cartao: string;
  /** Negativo na devolução (estorno ou reembolso), que abate o total do grupo. */
  valor: number;
  /** Ano da compra, só quando é diferente do ano em que ela conta. */
  compradoEm: string | null;
}

export interface VendasDoMes {
  nome: string;
  itens: Array<{ chave: string; data: string; descricao: string; valor: number }>;
  total: number;
  acimaDoLimite: boolean;
}

export interface ResumoImposto {
  ano: string;
  proventos: { total: number; ativos: Array<{ nome: string; pagamentos: number; valor: number }> };
  vendas: { total: number; acimaDoLimite: boolean; meses: VendasDoMes[] };
  gastos: GastoDedutivel[];
  /** Demais receitas e os aportes em Previdência, por categoria. */
  outros: Array<{ nome: string; valor: number }>;
  limites: Limites;
  /** Ano dos lançamentos a que os limites se referem. */
  anoDosLimites: number;
}

/** Os limites do ano ou, se ele não estiver cadastrado, os mais recentes. */
export function limitesDoAno(ano: string) {
  const anoDosLimites = LIMITES[Number(ano)] ? Number(ano) : Math.max(...Object.keys(LIMITES).map(Number));
  return { limites: LIMITES[anoDosLimites], anoDosLimites };
}

/** De janeiro a maio a pessoa declara o ano anterior. Sem lançamento no ano esperado, vale o mais recente. */
export function anoInicial(anos: string[], hoje: dayjs.Dayjs): string {
  const esperado = String(hoje.month() <= 4 ? hoje.year() - 1 : hoje.year());
  return anos.includes(esperado) ? esperado : (anos[0] ?? "");
}

export function anosDoImposto(dados: DadosDoResumo): string[] {
  return periodosDoRelatorio(dados).anos;
}

export function montarResumoImposto(dados: DadosDoResumo, categorias: CategoriaResponse[], ano: string): ResumoImposto {
  // A isenção das ações é sobre o valor vendido: aqui a venda entra inteira, mesmo com o custo calculado.
  const semCustoDasVendas = { ...dados, transacoes: dados.transacoes.map((t) => (t.custoDaVenda == null ? t : { ...t, custoDaVenda: null })) };
  const linhas = linhasDoRelatorio(semCustoDasVendas, categorias)
    .filter((linha) => linha.mes.startsWith(ano))
    .sort((a, b) => a.data.localeCompare(b.data) || a.descricao.localeCompare(b.descricao, "pt-BR"));
  const { limites, anoDosLimites } = limitesDoAno(ano);

  const receitas = linhas.filter((linha) => linha.tipo === "Receita");
  const rendimentos = receitas.filter((linha) => linha.categoria === "Rendimentos");
  const vendas = receitas.filter((linha) => linha.categoria === "Vendas");
  const demais = receitas.filter((linha) => linha.categoria !== "Rendimentos" && linha.categoria !== "Vendas");
  const previdencia = linhas.filter((linha) => linha.tipo === "Investimento" && linha.categoria === "Previdência");
  const totalDasVendas = somar(vendas);

  return {
    ano,
    proventos: {
      total: somar(rendimentos),
      ativos: agrupar(rendimentos, (linha) => semAcento(linha.descricao))
        .map((grupo) => ({ nome: grupo[0].descricao.trim(), pagamentos: grupo.length, valor: somar(grupo) }))
        .sort(doMaiorParaOMenor),
    },
    vendas: {
      total: totalDasVendas,
      acimaDoLimite: totalDasVendas > limites.vendasNoAno,
      meses: agrupar(vendas, (linha) => linha.mes).map((doMes) => {
        const total = somar(doMes);
        return {
          nome: nomeDoMes(doMes[0].mes),
          itens: doMes.map(({ chave, data, descricao, valor }) => ({ chave, data, descricao, valor })),
          total,
          acimaDoLimite: total > limites.vendasNoMes,
        };
      }),
    },
    gastos: linhas.flatMap((linha): GastoDedutivel[] => {
      if (linha.tipo !== "Despesa" || !ehDedutivel(linha.categoria)) return [];
      const anoDaCompra = linha.dataCompra.slice(0, 4);
      return [
        {
          chave: linha.chave,
          grupo: linha.categoria,
          descricao: linha.descricao,
          data: linha.data,
          cartao: linha.cartao,
          valor: linha.valor,
          compradoEm: anoDaCompra === ano ? null : anoDaCompra,
        },
      ];
    }),
    outros: [
      ...agrupar(demais, (linha) => linha.categoria)
        .map((grupo) => ({ nome: grupo[0].categoria || "Sem categoria", valor: somar(grupo) }))
        .sort(doMaiorParaOMenor),
      { nome: "Previdência", valor: somar(previdencia) },
    ],
    limites,
    anoDosLimites,
  };
}

/** Junta os gastos com o mesmo nome, na ordem do primeiro de cada nome. */
export const juntarGastosIguais = (gastos: GastoDedutivel[]) => agrupar(gastos, (gasto) => semAcento(gasto.descricao));

/** "7 gastos, de jun a dez" ou "2 gastos, em jun". Os gastos vêm em ordem de data. */
export function periodoDosGastos(gastos: GastoDedutivel[]) {
  const [primeiro, ultimo] = [gastos[0], gastos[gastos.length - 1]].map(({ data }) => dayjs(data).locale("pt-br").format("MMM"));
  return `${gastos.length} gastos, ${primeiro === ultimo ? `em ${primeiro}` : `de ${primeiro} a ${ultimo}`}`;
}

/** Só os gastos marcados, com os totais deles. */
export function gastosMarcados(gastos: GastoDedutivel[], desmarcados: ReadonlySet<string>) {
  const marcados = gastos.filter((gasto) => !desmarcados.has(gasto.chave));
  return {
    marcados,
    saude: somar(marcados.filter((gasto) => gasto.grupo === "Saúde")),
    educacao: somar(marcados.filter((gasto) => gasto.grupo === "Educação")),
    total: somar(marcados),
  };
}

const semCentavos = (valor: number) => `R$ ${valor.toLocaleString("pt-BR", { minimumFractionDigits: valor % 1 ? 2 : 0 })}`;

/** Textos que a tela e os arquivos mostram. */
export function avisosDoImposto({ ano, limites, anoDosLimites }: ResumoImposto) {
  const declaracao = anoDosLimites + 1;
  return {
    geral: "Use para preencher e conferir. Não substitui os informes da empresa, do banco e da corretora, e não inclui os seus bens e saldos em 31/12.",
    limites:
      String(anoDosLimites) === ano
        ? `Limites da declaração de ${declaracao}.`
        : `Os limites são os da declaração de ${declaracao}. Confira no site da Receita Federal se eles valem para a de ${Number(ano) + 1}.`,
    proventos: "Receitas da categoria Rendimentos. Veja no informe da corretora o que é dividendo, juros sobre capital próprio (JCP) ou rendimento de fundo.",
    vendas: `Até ${semCentavos(limites.vendasNoMes)} em vendas no mês, o lucro com ações é isento. Para criptomoedas, o limite é ${semCentavos(limites.criptoNoMes)}. Lucro com fundo imobiliário paga imposto em qualquer valor.`,
    vendasNoMes: `Passou de ${semCentavos(limites.vendasNoMes)}. Confira se há imposto a pagar.`,
    vendasNoAno: `As vendas do ano passaram de ${semCentavos(limites.vendasNoAno)}. Quem vende mais que isso em bolsa precisa declarar.`,
    gastos: "Esses descontos só valem no modelo completo da declaração. Guarde os recibos. O que você lançou como dinheiro devolvido, como o reembolso do plano de saúde, já sai do total. Compra no cartão conta no ano da fatura.",
    educacao: `até ${semCentavos(limites.educacao)} por pessoa`,
    educacaoAcima: `O desconto de Educação vai até ${semCentavos(limites.educacao)} por pessoa.`,
    salario: "Este é o valor que caiu na conta. Na declaração vai o valor bruto, que está no informe da empresa.",
  };
}

export const avisoDaCompra = (gasto: GastoDedutivel) =>
  gasto.compradoEm && `Compra feita em ${gasto.compradoEm}. Confira em que ano declarar.`;

const ehDedutivel = (categoria: string): categoria is GrupoDedutivel => categoria === "Saúde" || categoria === "Educação";

const semAcento = (texto: string) => texto.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();

const doMaiorParaOMenor = (a: { nome: string; valor: number }, b: { nome: string; valor: number }) =>
  b.valor - a.valor || a.nome.localeCompare(b.nome, "pt-BR");

function nomeDoMes(mes: string) {
  const nome = dayjs(`${mes}-01`).locale("pt-br").format("MMMM");
  return nome.charAt(0).toUpperCase() + nome.slice(1);
}

function agrupar<T>(linhas: T[], chaveDe: (linha: T) => string): T[][] {
  const grupos = new Map<string, T[]>();
  for (const linha of linhas) {
    const chave = chaveDe(linha);
    grupos.set(chave, [...(grupos.get(chave) ?? []), linha]);
  }
  return [...grupos.values()];
}
