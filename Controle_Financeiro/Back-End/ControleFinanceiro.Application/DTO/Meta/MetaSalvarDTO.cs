namespace ControleFinanceiro.Application.DTO.Meta
{
    public class MetaSalvarDTO
    {
        public string Nome { get; set; } = string.Empty;
        public decimal Valor { get; set; }

        /// <summary>Qualquer dia do mês limite. Sem ele, a meta não tem prazo.</summary>
        public DateOnly? Prazo { get; set; }
    }
}
