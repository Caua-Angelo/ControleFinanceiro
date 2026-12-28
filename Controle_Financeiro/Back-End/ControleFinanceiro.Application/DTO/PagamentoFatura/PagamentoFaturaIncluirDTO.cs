namespace ControleFinanceiro.Application.DTO.PagamentoFatura
{
    public class PagamentoFaturaIncluirDTO
    {
        public int CartaoId { get; set; }

        /// <summary>Qualquer dia do mês da fatura.</summary>
        public DateOnly Mes { get; set; }

        public decimal Valor { get; set; }

        /// <summary>Dia em que a pessoa pagou, até hoje.</summary>
        public DateOnly Data { get; set; }
    }
}
