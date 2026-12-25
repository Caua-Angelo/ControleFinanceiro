namespace ControleFinanceiro.Application.DTO.Meta
{
    public class MetaDTO
    {
        public int Id { get; set; }
        public string Nome { get; set; } = string.Empty;
        public decimal Valor { get; set; }

        /// <summary>O que já estava guardado antes. Não inclui a sobra dos meses.</summary>
        public decimal Guardado { get; set; }

        /// <summary>Primeiro dia do mês em que a sobra começa a contar para a meta.</summary>
        public DateOnly Desde { get; set; }

        /// <summary>Primeiro dia do mês limite; nulo quando não tem prazo.</summary>
        public DateOnly? Prazo { get; set; }
    }
}
