using ControleFinanceiro.Domain.Enums;

namespace ControleFinanceiro.Application.DTO.Recorrencia
{
    public class RecorrenciaConsultarDTO
    {
        public int Id { get; set; }
        public string Descricao { get; set; } = string.Empty;
        public decimal Valor { get; set; }
        public TipoTransacao Tipo { get; set; }
        public int CategoriaId { get; set; }
        public string CategoriaDescricao { get; set; } = string.Empty;
        public int? CartaoId { get; set; }
        public string? CartaoNome { get; set; }
        public int DiaDoMes { get; set; }
        public DateOnly ProximaData { get; set; }
        public DateOnly? MesFinal { get; set; }

        /// <summary>"ativa", "pausada" ou "encerrada".</summary>
        public string Situacao { get; set; } = string.Empty;
    }
}
