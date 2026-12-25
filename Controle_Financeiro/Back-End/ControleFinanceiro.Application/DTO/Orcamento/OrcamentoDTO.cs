namespace ControleFinanceiro.Application.DTO.Orcamento
{
    public class OrcamentoDTO
    {
        /// <summary>Nula no limite do total de gastos.</summary>
        public int? CategoriaId { get; set; }

        /// <summary>Limite por mês, em reais; nulo quando é em %.</summary>
        public decimal? Valor { get; set; }

        /// <summary>Limite por mês, em % da receita; nulo quando é em reais.</summary>
        public decimal? Percentual { get; set; }
    }
}
