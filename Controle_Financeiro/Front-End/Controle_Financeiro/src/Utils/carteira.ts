import type dayjs from "dayjs";

import { lerData, type TransacaoComCartao } from "./mesesLancamento";
import { calcularPosicoes, calcularVendas, chaveDoAtivo, ehVenda } from "./precoMedio";
import { ehProvento } from "./proventos";

export interface AtivoDaCarteira {
  nome: string;
  /** Código na bolsa, em maiúsculas. */
  codigo: string;
  /** Nulo quando falta a quantidade de algum lançamento. */
  quantidade: number | null;
  precoMedio: number | null;
  precoAtual: number | null;
  pago: number;
  /** Quanto vale hoje. Sem preço atual ou sem quantidade, é o que foi pago. */
  saldo: number;
  /** O preço atual contra o preço médio, em %. */
  variacao: number | null;
  /** Variação do preço, proventos e lucro das vendas, em % do que foi pago. */
  rentabilidade: number | null;
  proventos: number;
  /** Lucro das vendas calculadas do mesmo ativo. */
  lucro: number;
  /** % do total da carteira. */
  parte: number;
}

export interface Carteira {
  ativos: AtivoDaCarteira[];
  total: number;
  variacao: number | null;
  rentabilidade: number | null;
}

export interface VendaFeita {
  id: number;
  nome: string;
  /** "YYYY-MM-DD" */
  data: string;
  vendido: number;
  /** Nulos quando falta alguma quantidade para calcular. */
  pago: number | null;
  lucro: number | null;
}

export interface Vendas {
  linhas: VendaFeita[];
  /** Soma das vendas calculadas, ou nulo quando não há nenhuma. */
  lucro: number | null;
}

/** Não é dinheiro posto para render: fica fora da carteira, como na simulação. */
const RESERVA = "Reserva de emergência";

const somar = (valores: number[]) => valores.reduce((soma, valor) => soma + Math.round(valor * 100), 0) / 100;
const emPorcento = (ganho: number, pago: number) => (pago > 0 ? (ganho / pago) * 100 : null);

const ateHoje = (transacoes: TransacaoComCartao[], hoje: dayjs.Dayjs) =>
  transacoes.filter((t) => {
    const data = lerData(t.data);
    return data && !data.isAfter(hoje, "day");
  });

/** As vendas até hoje, da mais nova para a mais antiga. */
export function montarVendas(transacoes: TransacaoComCartao[], hoje: dayjs.Dayjs): Vendas {
  const feitas = ateHoje(transacoes, hoje);
  const calculos = calcularVendas(feitas);
  const linhas = feitas
    .filter(ehVenda)
    .map((t) => {
      const calculo = calculos.get(t.id);
      const pago = calculo?.calculada ? calculo.custo : null;
      return { id: t.id, nome: t.descricao.trim(), data: t.data.slice(0, 10), vendido: t.valor, pago, lucro: pago === null ? null : somar([t.valor, -pago]) };
    })
    .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);
  const lucros = linhas.flatMap(({ lucro }) => lucro ?? []);
  return { linhas, lucro: lucros.length > 0 ? somar(lucros) : null };
}

/** O que a pessoa tem hoje, com o preço de cada ativo. Nula quando ela não tem nenhum. */
export function montarCarteira(transacoes: TransacaoComCartao[], precos: Record<string, number>, hoje: dayjs.Dayjs): Carteira | null {
  const feitas = ateHoje(transacoes, hoje);
  const posicoes = [...calcularPosicoes(feitas)].filter(([, { categoria }]) => categoria !== RESERVA);
  if (posicoes.length === 0) return null;

  const vendas = montarVendas(transacoes, hoje).linhas;
  const proventos = feitas.filter(ehProvento);
  const linhas = posicoes.map(([chave, { nome, quantidade, pago }]) => {
    const codigo = nome.toUpperCase();
    const precoAtual = Object.hasOwn(precos, codigo) ? precos[codigo] : null;
    const valeHoje = precoAtual === null || quantidade === null ? null : somar([precoAtual * quantidade]);
    const recebido = somar(proventos.filter((t) => chaveDoAtivo(t.descricao) === chave).map((t) => t.valor));
    const lucro = somar(vendas.filter((venda) => chaveDoAtivo(venda.nome) === chave).map((venda) => venda.lucro ?? 0));
    const saldo = valeHoje ?? pago;
    return {
      nome, codigo, quantidade, pago, precoAtual, saldo, lucro,
      precoMedio: quantidade === null ? null : pago / quantidade,
      variacao: valeHoje === null ? null : emPorcento(valeHoje - pago, pago),
      rentabilidade: valeHoje === null ? null : emPorcento(valeHoje - pago + recebido + lucro, pago),
      proventos: recebido,
    };
  });

  const total = somar(linhas.map(({ saldo }) => saldo));
  const pago = somar(linhas.map((linha) => linha.pago));
  const ganhos = somar(linhas.flatMap((linha) => [linha.proventos, linha.lucro]));
  const temPreco = linhas.some(({ variacao }) => variacao !== null);
  return {
    ativos: linhas.map((linha) => ({ ...linha, parte: total > 0 ? (linha.saldo / total) * 100 : 0 })).sort((a, b) => b.saldo - a.saldo),
    total,
    variacao: temPreco ? emPorcento(total - pago, pago) : null,
    rentabilidade: temPreco ? emPorcento(total - pago + ganhos, pago) : null,
  };
}
