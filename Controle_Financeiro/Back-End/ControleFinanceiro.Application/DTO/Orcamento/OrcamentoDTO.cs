namespace ControleFinanceiro.Application.DTO.Orcamento
{
    public class OrcamentoDTO
    {
        public int CategoriaId { get; set; }

        /// <summary>Limite por mês, em reais.</summary>
        public decimal Valor { get; set; }
    }
}
