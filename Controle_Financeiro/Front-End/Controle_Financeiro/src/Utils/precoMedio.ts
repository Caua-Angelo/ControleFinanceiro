import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import type { TransacaoResponse } from "../Types/TransacaoResponse";

/** Categoria de receita das vendas de ativos. */
export const CATEGORIA_VENDAS = "Vendas";

/** Diferença de quantidade que conta como zero, para frações de cripto não sobrarem por arredondamento. */
const QUASE_ZERO = 1e-9;

type Lancamento = Pick<TransacaoResponse, "id" | "descricao" | "valor" | "tipo" | "data" | "categoriaDescricao" | "finalidadeCategoria" | "quantidade">;

/** O mesmo ativo com maiúsculas ou acentos diferentes: "petr4" e "PETR4" são um só. */
export const chaveDoAtivo = (descricao: string) =>
  descricao
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

export const ehVenda = (t: Pick<TransacaoResponse, "finalidadeCategoria" | "categoriaDescricao">) =>
  t.finalidadeCategoria === Finalidade.Receita && t.categoriaDescricao === CATEGORIA_VENDAS;

const ehCompra = (t: Pick<TransacaoResponse, "finalidadeCategoria">) => t.finalidadeCategoria === Finalidade.Investimento;

export interface VendaCalculada {
  calculada: true;
  /** Preço médio vezes a quantidade vendida, em reais com centavos. */
  custo: number;
  precoMedio: number;
  /** Quantas a pessoa tinha antes da venda. */
  posicao: number;
  /** Categoria em que o ativo foi comprado, como "Ações e fundos". */
  categoria: string;
}

export interface VendaSemCalculo {
  calculada: false;
  motivo: "venda-sem-quantidade" | "faltam-quantidades" | "sem-compras" | "mais-que-a-posicao";
  /** Compras e vendas anteriores do mesmo ativo sem quantidade. */
  semQuantidade: number;
  /** Quantas o site calcula que a pessoa tinha, quando dá para saber. */
  posicao: number | null;
}

export type ResultadoDaVenda = VendaCalculada | VendaSemCalculo;

const dataDe = (t: Lancamento) => /^\d{4}-\d{2}-\d{2}/.exec(t.data ?? "")?.[0] ?? "";

/**
 * Custo de cada venda pelo preço médio, como na regra da Receita Federal. Por ativo, em ordem de data, com as compras
 * antes das vendas no mesmo dia: a compra soma a quantidade e o valor pago; a venda tira a quantidade vendida e o
 * custo dela, sem mudar o preço médio. Vender tudo zera o ativo. Uma quantidade que falta deixa sem cálculo
 * aquela venda e as seguintes do mesmo ativo, porque não dá mais para saber a posição.
 */
export function calcularVendas(transacoes: readonly Lancamento[]): Map<number, ResultadoDaVenda> {
  const porAtivo = new Map<string, Lancamento[]>();
  for (const t of transacoes) {
    if (!ehCompra(t) && !ehVenda(t)) continue;
    const chave = chaveDoAtivo(t.descricao);
    porAtivo.set(chave, [...(porAtivo.get(chave) ?? []), t]);
  }

  const resultados = new Map<number, ResultadoDaVenda>();
  for (const lancamentos of porAtivo.values()) {
    const emOrdem = [...lancamentos].sort(
      (a, b) => dataDe(a).localeCompare(dataDe(b)) || Number(ehVenda(a)) - Number(ehVenda(b)) || a.id - b.id,
    );

    let posicao = 0;
    let custoEmCentavos = 0;
    let semQuantidade = 0;
    // Uma venda sem cálculo deixa a posição desconhecida dali em diante.
    let perdeuAPosicao = false;
    let categoria = "";

    for (const t of emOrdem) {
      const quantidade = t.quantidade != null && t.quantidade > 0 ? Number(t.quantidade) : null;

      if (ehCompra(t)) {
        if (quantidade == null) semQuantidade++;
        else {
          posicao += quantidade;
          custoEmCentavos += Math.round(Number(t.valor) * 100);
        }
        categoria = t.categoriaDescricao;
        continue;
      }

      const conhecida = semQuantidade === 0 && !perdeuAPosicao;
      const motivo: VendaSemCalculo["motivo"] | null =
        quantidade == null
          ? "venda-sem-quantidade"
          : semQuantidade > 0
            ? "faltam-quantidades"
            : perdeuAPosicao || quantidade > posicao + QUASE_ZERO
              ? posicao <= QUASE_ZERO && !perdeuAPosicao
                ? "sem-compras"
                : "mais-que-a-posicao"
              : null;

      if (motivo || quantidade == null) {
        resultados.set(t.id, { calculada: false, motivo: motivo ?? "venda-sem-quantidade", semQuantidade, posicao: conhecida ? posicao : null });
        if (quantidade == null) semQuantidade++;
        else perdeuAPosicao = true;
        continue;
      }

      const custo = Math.round((custoEmCentavos * quantidade) / posicao);
      resultados.set(t.id, {
        calculada: true,
        custo: custo / 100,
        precoMedio: custoEmCentavos / 100 / posicao,
        posicao,
        categoria,
      });
      posicao -= quantidade;
      custoEmCentavos -= custo;
      if (posicao <= QUASE_ZERO) {
        posicao = 0;
        custoEmCentavos = 0;
      }
    }
  }
  return resultados;
}

/** As transações com o custo de cada venda calculada. As outras voltam iguais. */
export function comCustoDasVendas<T extends Lancamento>(transacoes: T[]): T[] {
  const vendas = calcularVendas(transacoes);
  if (vendas.size === 0) return transacoes;
  return transacoes.map((t) => {
    const venda = vendas.get(t.id);
    if (!venda?.calculada) return t;
    return { ...t, custoDaVenda: venda.custo, categoriaDaCompra: venda.categoria };
  });
}

/** Resultado de uma venda que ainda está no formulário, contra as transações já lançadas. */
export function simularVenda(
  transacoes: readonly Lancamento[],
  venda: { id?: number | null; descricao: string; data: string; valor: number; quantidade: number | null },
): ResultadoDaVenda {
  const id = venda.id ?? Number.MIN_SAFE_INTEGER;
  const outras = transacoes.filter((t) => t.id !== id);
  const lancamento: Lancamento = {
    id,
    descricao: venda.descricao,
    valor: venda.valor,
    tipo: TipoTransacao.Receita,
    data: venda.data,
    categoriaDescricao: CATEGORIA_VENDAS,
    finalidadeCategoria: Finalidade.Receita,
    quantidade: venda.quantidade,
  };
  return calcularVendas([...outras, lancamento]).get(id)!;
}
