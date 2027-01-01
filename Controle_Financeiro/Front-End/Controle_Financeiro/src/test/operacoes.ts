import { Finalidade } from "../Types/Finalidade";
import type { TransacaoComCartao } from "../Utils/mesesLancamento";

let id = 1;
const base = { usuarioId: 1, usuarioNome: "Teste" };

/** Compras, vendas e proventos de mentira para os testes da carteira. */
export const compra = (descricao: string, data: string, valor: number, quantidade: number | null, categoriaDescricao = "Ações e fundos"): TransacaoComCartao => ({
  ...base, id: id++, descricao, data, valor, quantidade, tipo: 3, categoriaId: 30, categoriaDescricao, finalidadeCategoria: Finalidade.Investimento,
});
export const venda = (descricao: string, data: string, valor: number, quantidade: number | null): TransacaoComCartao => ({
  ...base, id: id++, descricao, data, valor, quantidade, tipo: 1, categoriaId: 27, categoriaDescricao: "Vendas", finalidadeCategoria: Finalidade.Receita,
});
export const provento = (descricao: string, data: string, valor: number): TransacaoComCartao => ({
  ...base, id: id++, descricao, data, valor, tipo: 1, categoriaId: 21, categoriaDescricao: "Rendimentos", finalidadeCategoria: Finalidade.Receita,
});
