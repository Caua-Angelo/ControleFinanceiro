
using ControleFinanceiro.Domain.Enums;

namespace ControleFinanceiro.Application.DTO.Transacao
{
    public class TransacaoAtualizarDTO
    {
        public string Descricao { get; set; } = string.Empty;
        public decimal Valor { get; set; }
        public TipoTransacao Tipo { get; set; }

        public int CategoriaId { get; set; }
        public DateOnly Data { get; set; }

        public int? CartaoId { get; set; }

        /// <summary>Só em investimentos e vendas. Com ela, o site calcula o preço médio e o lucro da venda.</summary>
        public decimal? Quantidade { get; set; }

        /// <summary>Despesa que é dinheiro devolvido (estorno ou reembolso): diminui os gastos em vez de somar.</summary>
        public bool Devolucao { get; set; }
    }
}
