namespace ControleFinanceiro.Application.DTO.PagamentoFatura
{
    public class PagamentoFaturaDTO
    {
        public int Id { get; set; }
        public int CartaoId { get; set; }

        /// <summary>Primeiro dia do mês da fatura.</summary>
        public DateOnly Mes { get; set; }

        public decimal Valor { get; set; }
        public DateOnly Data { get; set; }
    }
}
