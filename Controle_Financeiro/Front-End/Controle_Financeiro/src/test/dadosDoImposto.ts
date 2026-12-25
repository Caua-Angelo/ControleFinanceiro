import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import type { DadosDoResumo } from "../Utils/relatorio";

let proximoId = 1;
export function lancamento(data: string, categoria: string, descricao: string, valor: number, cartaoId: number | null = null) {
  const [tipo, finalidadeCategoria] = ["Saúde", "Educação", "Mercado"].includes(categoria)
    ? [TipoTransacao.Despesa, Finalidade.Despesa]
    : categoria === "Previdência"
      ? [TipoTransacao.Investimento, Finalidade.Investimento]
      : [TipoTransacao.Receita, Finalidade.Receita];
  return {
    id: proximoId++,
    descricao,
    valor,
    tipo,
    usuarioId: 1,
    usuarioNome: "Cauã",
    categoriaId: 1,
    categoriaDescricao: categoria,
    finalidadeCategoria,
    data: `${data}T00:00:00`,
    cartaoId,
  };
}

/** 2026 e 2027, com cartão que fecha no dia 10 e vence no dia 17. */
export const DADOS_IMPOSTO: DadosDoResumo = {
  cartoes: [{ id: 10, nome: "Nubank", imagem: "", diaFechamento: 10, diaVencimento: 17 }],
  transacoes: [
    lancamento("2026-05-20", "Rendimentos", "PETR4", 10),
    lancamento("2026-08-20", "Rendimentos", " petr4 ", 15.5),
    lancamento("2026-06-15", "Rendimentos", "MXRF11", 9.1),
    lancamento("2027-01-04", "Rendimentos", "BBDC4", 2.1),
    lancamento("2026-03-10", "Vendas", "PETR4", 20000),
    lancamento("2026-10-08", "Vendas", "BTC", 20000),
    lancamento("2026-10-09", "Vendas", "MXRF11", 0.01),
    lancamento("2026-09-05", "Salário", "Salário", 5500),
    lancamento("2026-11-05", "Previdência", "PGBL", 300),
    lancamento("2026-05-14", "Saúde", "Consulta", 250),
    lancamento("2026-09-20", "Saúde", "Farmácia", 80),
    lancamento("2026-12-20", "Saúde", "Dentista", 180, 10),
    lancamento("2026-09-08", "Educação", "Pós", 4000),
    lancamento("2026-09-09", "Mercado", "Feira", 70),
  ],
  compras: [
    {
      id: 1,
      descricao: "Curso",
      valorTotal: 200,
      quantidadeParcelas: 2,
      dataCompra: "2026-12-01T00:00:00",
      cartaoId: 10,
      categoriaId: 7,
      parcelas: [
        { id: 1, numero: 1, valor: 100, dataVencimento: "2026-12-17T00:00:00", paga: true },
        { id: 2, numero: 2, valor: 100, dataVencimento: "2027-01-17T00:00:00", paga: false },
      ],
    },
  ],
};

export const CATEGORIAS_IMPOSTO: CategoriaResponse[] = [{ id: 7, descricao: "Educação", finalidade: Finalidade.Despesa }];
