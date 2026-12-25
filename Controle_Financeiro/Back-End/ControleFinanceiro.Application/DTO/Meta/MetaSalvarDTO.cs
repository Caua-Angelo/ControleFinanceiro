namespace ControleFinanceiro.Application.DTO.Meta
{
    public class MetaSalvarDTO
    {
        public string Nome { get; set; } = string.Empty;
        public decimal Valor { get; set; }

        /// <summary>Qualquer dia do mês limite. Sem ele, a meta não tem prazo.</summary>
        public DateOnly? Prazo { get; set; }

        /// <summary>Quanto já estava guardado antes. Sem ele, a meta nova começa em zero e a existente não muda.</summary>
        public decimal? Guardado { get; set; }

        /// <summary>Posição na ordem, a partir de 1. Sem ela, a meta nova vai para o fim e a existente não muda.</summary>
        public int? Posicao { get; set; }
    }
}
