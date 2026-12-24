import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { Finalidade } from "../Types/Finalidade";
import type { DadosDoResumo } from "../Utils/relatorio";

const base = { usuarioId: 1, usuarioNome: "Cauã", categoriaId: 1 };

/** Novembro e dezembro de 2026 e janeiro de 2027, com cartão que fecha no dia 10. */
export const DADOS: DadosDoResumo = {
  cartoes: [{ id: 10, nome: "Nubank", imagem: "", diaFechamento: 10, diaVencimento: 17 }],
  transacoes: [
    { ...base, id: 1, descricao: "Salário", valor: 6200, tipo: 1, categoriaDescricao: "Trabalho", finalidadeCategoria: Finalidade.Receita, data: "2026-12-05T00:00:00" },
    { ...base, id: 2, descricao: "Feira", valor: 0.1, tipo: 2, categoriaDescricao: "Mercado", finalidadeCategoria: Finalidade.Despesa, data: "2026-12-09T00:00:00" },
    { ...base, id: 3, descricao: "Pão", valor: 0.2, tipo: 2, categoriaDescricao: "Mercado", finalidadeCategoria: Finalidade.Despesa, data: "2026-12-08T00:00:00" },
    // Depois do fechamento de novembro: conta em dezembro.
    { ...base, id: 4, descricao: "Jantar", valor: 210.15, tipo: 2, categoriaDescricao: "Lazer", finalidadeCategoria: Finalidade.Despesa, data: "2026-11-12T00:00:00", cartaoId: 10 },
    // Despesa antiga com categoria de investimento.
    { ...base, id: 5, descricao: "Tesouro Selic", valor: 500, tipo: 2, categoriaDescricao: "Reserva", finalidadeCategoria: Finalidade.Investimento, data: "2026-12-20T00:00:00" },
    { ...base, id: 6, descricao: "+1 café", valor: 8, tipo: 2, categoriaDescricao: "Lazer", finalidadeCategoria: Finalidade.Despesa, data: "2026-11-02T00:00:00" },
  ],
  compras: [
    {
      id: 1,
      descricao: "Notebook",
      valorTotal: 700,
      quantidadeParcelas: 2,
      dataCompra: "2026-12-01T00:00:00",
      cartaoId: 10,
      categoriaId: 7,
      parcelas: [
        { id: 1, numero: 1, valor: 350, dataVencimento: "2026-12-17T00:00:00", paga: true },
        { id: 2, numero: 2, valor: 350, dataVencimento: "2027-01-17T00:00:00", paga: false },
      ],
    },
  ],
};

export const CATEGORIAS: CategoriaResponse[] = [{ id: 7, descricao: "Eletrônicos", finalidade: Finalidade.Despesa }];
