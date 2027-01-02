import dayjs from "dayjs";

import type { CartaoResponse } from "../Services/CartaoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import type { Extrato, LinhaArquivo } from "./extrato";
import { cartaoIdDaTransacao, lerData, mesCompetenciaTransacao, type TransacaoComCartao } from "./mesesLancamento";

/** Linha do extrato pronta para a pessoa conferir. */
export interface LinhaExtrato {
  identificador: string;
  /** "YYYY-MM-DD". */
  data: string;
  descricao: string;
  /** Sempre positivo: o sinal vira o tipo. */
  valor: number;
  tipo: TipoTransacao;
  /** Despesa marcada como dinheiro devolvido: o estorno no cartão, ou o que a pessoa trocou para devolução. */
  devolucao: boolean;
  categoriaId: number | null;
  escolhida: boolean;
  /** Já importada ou com data futura: não pode ser escolhida. */
  bloqueada: boolean;
  /** Por que a linha veio desmarcada. */
  aviso: string | null;
}

export interface DadosDaConta {
  transacoes: TransacaoComCartao[];
  compras: CompraParceladaResponse[];
  categorias: CategoriaResponse[];
  cartoes: CartaoResponse[];
}

const DIAS_PARECIDOS = 3;

export const FINALIDADE_DO_TIPO: Record<TipoTransacao, Finalidade> = {
  [TipoTransacao.Receita]: Finalidade.Receita,
  [TipoTransacao.Despesa]: Finalidade.Despesa,
  [TipoTransacao.Investimento]: Finalidade.Investimento,
};

/** Prepara as linhas para a conferência. `cartaoId` é o cartão que recebe as compras, ou null para a conta. */
export async function montarLinhas(extrato: Extrato, cartaoId: number | null, dados: DadosDaConta, hoje: string): Promise<LinhaExtrato[]> {
  const identificadores = await identificar(extrato.linhas, cartaoId);
  const doArquivo = new Set(identificadores);
  const importados = new Set(dados.transacoes.map((transacao) => transacao.identificadorImportacao));
  // O que já veio deste arquivo aparece na própria linha, então não serve de parecido para as outras.
  const existentes = lancamentosExistentes(dados).filter((existente) => !existente.identificador || !doArquivo.has(existente.identificador));
  const sinal = cartaoId !== null && compraVemPositiva(extrato) ? -1 : 1;

  return extrato.linhas.map((linha, indice) => {
    const identificador = identificadores[indice];
    const entrada = linha.valor * sinal > 0;
    // Crédito no cartão que não é o pagamento da fatura é dinheiro devolvido de uma compra (estorno).
    const devolucao = cartaoId !== null && entrada && !ehPagamentoDaFatura(linha.descricao);
    const tipo = entrada && !devolucao ? TipoTransacao.Receita : TipoTransacao.Despesa;
    const descricao = limparDescricao(linha.descricao);
    const base = { identificador, data: linha.data, descricao, valor: Math.abs(linha.valor), tipo, devolucao };

    const bloqueio = importados.has(identificador) ? "Já importada" : linha.data > hoje ? "Data futura" : null;
    const aviso = bloqueio ?? avisoDaDescricao(linha.descricao, entrada, cartaoId !== null) ?? avisoDeParecido(base, cartaoId, existentes, dados.cartoes);
    const categoriaId = devolucao ? sugerirCategoriaDaDevolucao(descricao, dados) : sugerirCategoria(descricao, tipo, dados);
    return { ...base, categoriaId, escolhida: !aviso, bloqueada: bloqueio !== null, aviso };
  });
}

/** Categoria do lançamento mais recente com a mesma descrição e o mesmo tipo. */
export function sugerirCategoria(descricao: string, tipo: TipoTransacao, { transacoes, categorias }: Pick<DadosDaConta, "transacoes" | "categorias">) {
  const procurada = semAcento(descricao);
  const servem = new Set(categorias.filter((categoria) => categoria.finalidade === FINALIDADE_DO_TIPO[tipo]).map((categoria) => categoria.id));
  const iguais = transacoes.filter(
    (transacao) => transacao.tipo === tipo && servem.has(transacao.categoriaId) && semAcento(transacao.descricao) === procurada,
  );
  if (iguais.length === 0) return null;
  return iguais.reduce((recente, atual) => (atual.data > recente.data ? atual : recente)).categoriaId;
}

/** Palavras que os bancos põem antes ou depois do nome da loja num estorno ("Estorno Loja X", "Loja X - reembolso"). */
const PALAVRAS_DO_ESTORNO = /\b(estorno|estornado|estornada|reembolso|devolucao|devolvido|cancelamento|cancelado|cancelada|credito( de)?|ajuste)\b/g;

/**
 * Categoria da despesa mais recente com a mesma descrição, sem as palavras do estorno. Uma devolução já lançada com
 * a mesma descrição também serve.
 */
export function sugerirCategoriaDaDevolucao(descricao: string, dados: Pick<DadosDaConta, "transacoes" | "categorias">) {
  const daLoja = semAcento(descricao).replace(PALAVRAS_DO_ESTORNO, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  return sugerirCategoria(daLoja, TipoTransacao.Despesa, dados) ?? sugerirCategoria(descricao, TipoTransacao.Despesa, dados);
}

/** Troca o que a API não aceita na descrição ("PAG*LOJA/SP" vira "PAG LOJA SP"). */
export function limparDescricao(texto: string) {
  const limpa = texto
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}\s.,()+-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100)
    .trim();
  return limpa.length >= 3 ? limpa : `Transação ${limpa}`.trim();
}

/** Resumo SHA-256 da linha. O número da conta entra na conta do resumo, mas não sai do navegador. */
async function identificar(linhas: LinhaArquivo[], cartaoId: number | null) {
  const vezes = new Map<string, number>();
  const chaves = linhas.map((linha) => {
    // O CSV não diz de qual conta é. O cartão escolhido separa a mesma assinatura cobrada em dois cartões.
    const conta = linha.conta || `csv/${cartaoId ?? "conta"}`;
    const chave = JSON.stringify([conta, linha.codigo || linha.descricao, linha.data, Math.round(linha.valor * 100)]);
    // Duas compras iguais no mesmo dia são linhas diferentes.
    const vez = (vezes.get(chave) ?? 0) + 1;
    vezes.set(chave, vez);
    return `${chave}#${vez}`;
  });
  return Promise.all(
    chaves.map(async (chave) => {
      const resumo = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(chave));
      return [...new Uint8Array(resumo)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    }),
  );
}

/** No cartão, uns bancos escrevem a compra como positiva e outros como negativa. A maioria das linhas são compras. */
function compraVemPositiva({ formato, linhas }: Extrato) {
  const positivas = linhas.filter((linha) => linha.valor > 0).length;
  const negativas = linhas.length - positivas;
  return positivas === negativas ? formato === "csv" : positivas > negativas;
}

const ehPagamentoDaFatura = (original: string) => /\b(pagamento|pagto|pgto)\b/.test(semAcento(original));

function avisoDaDescricao(original: string, entrada: boolean, noCartao: boolean) {
  const texto = semAcento(original);
  if (/^saldo\b/.test(texto)) return "Parece um saldo, não uma transação";
  if (noCartao) {
    // O estorno vem marcado como devolução, sem aviso.
    if (entrada) return ehPagamentoDaFatura(original) ? "Pagamento da fatura, não é uma receita" : null;
    const parcela = /\b(\d{1,2})\s?(?:\/|de)\s?(\d{1,2})\b/.exec(texto);
    if (parcela && Number(parcela[2]) >= 2 && Number(parcela[1]) >= 1 && Number(parcela[1]) <= Number(parcela[2])) {
      return 'É uma parcela. Cadastre a compra inteira em "Nova transação"';
    }
    return null;
  }
  const pagaCartao = /\b(pagamento|pagto|pgto|pag|gastos?)\b.*\b(fatura|cartao (de )?credito)\b|\bfatura\b.*\bcartao\b/.test(texto);
  return !entrada && pagaCartao ? "É o pagamento da fatura. As compras já aparecem no cartão" : null;
}

interface Existente {
  descricao: string;
  data: dayjs.Dayjs;
  /** Mês da fatura, para o que está em um cartão. */
  fatura: string;
  cartaoId: number | null;
  centavos: number;
  tipo: number;
  devolucao: boolean;
  identificador?: string | null;
  usado: boolean;
}

function lancamentosExistentes({ transacoes, compras, cartoes }: DadosDaConta): Existente[] {
  const comuns = transacoes.flatMap((transacao): Existente[] => {
    const data = lerData(transacao.data);
    if (!data) return [];
    return [
      {
        descricao: transacao.descricao,
        data,
        fatura: mesCompetenciaTransacao(transacao, cartoes)?.format("YYYY-MM") ?? "",
        cartaoId: cartaoIdDaTransacao(transacao),
        centavos: Math.round(transacao.valor * 100),
        tipo: transacao.tipo,
        devolucao: Boolean(transacao.devolucao),
        identificador: transacao.identificadorImportacao,
        usado: false,
      },
    ];
  });
  const parcelas = compras.flatMap((compra) =>
    (compra.parcelas ?? []).flatMap((parcela): Existente[] => {
      const data = lerData(parcela.dataVencimento);
      if (!data) return [];
      return [
        {
          descricao: `${compra.descricao} (${parcela.numero} de ${compra.quantidadeParcelas})`,
          data,
          fatura: data.format("YYYY-MM"),
          cartaoId: compra.cartaoId,
          centavos: Math.round(parcela.valor * 100),
          tipo: TipoTransacao.Despesa,
          devolucao: false,
          usado: false,
        },
      ];
    }),
  );
  return [...comuns, ...parcelas];
}

/**
 * Procura um lançamento de mesmo tipo e valor em data próxima ou, no cartão, na mesma fatura.
 * Cada lançamento explica uma linha só: com duas compras iguais e uma já lançada, a outra continua marcada.
 */
function avisoDeParecido(
  linha: Pick<LinhaExtrato, "data" | "valor" | "tipo" | "devolucao">,
  cartaoId: number | null,
  existentes: Existente[],
  cartoes: CartaoResponse[],
) {
  const data = dayjs(linha.data);
  const centavos = Math.round(linha.valor * 100);
  const fatura = mesCompetenciaTransacao({ ...linha, cartaoId } as TransacaoComCartao, cartoes)?.format("YYYY-MM");

  const parecido = existentes.find(
    (existente) =>
      !existente.usado &&
      existente.tipo === linha.tipo &&
      // O estorno tem o mesmo valor da compra, mas não é ela.
      existente.devolucao === linha.devolucao &&
      existente.centavos === centavos &&
      (Math.abs(existente.data.diff(data, "day")) <= DIAS_PARECIDOS ||
        (cartaoId !== null && existente.cartaoId === cartaoId && existente.fatura === fatura)),
  );
  if (!parecido) return null;
  parecido.usado = true;
  return `Pode já estar no Octapod: ${parecido.descricao}, ${parecido.data.format("DD/MM")}`;
}

function semAcento(texto: string) {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
