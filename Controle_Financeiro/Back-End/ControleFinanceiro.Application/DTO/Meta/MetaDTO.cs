namespace ControleFinanceiro.Application.DTO.Meta
{
    public class MetaDTO
    {
        public int Id { get; set; }
        public string Nome { get; set; } = string.Empty;
        public decimal Valor { get; set; }
        public decimal Guardado { get; set; }

        /// <summary>Primeiro dia do mês limite; nulo quando não tem prazo.</summary>
        public DateOnly? Prazo { get; set; }
    }
}
