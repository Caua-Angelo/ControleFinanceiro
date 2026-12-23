using ControleFinanceiro.Domain.Enums;

namespace ControleFinanceiro.Application.DTO.Recorrencia
{
    public class RecorrenciaCriarDTO
    {
        public string Descricao { get; set; } = string.Empty;
        public decimal Valor { get; set; }
        public TipoTransacao Tipo { get; set; }
        public int CategoriaId { get; set; }
        public int? CartaoId { get; set; }

        /// <summary>Data do primeiro lançamento; o dia dela vale para os próximos meses.</summary>
        public DateOnly Data { get; set; }

        /// <summary>Qualquer dia do último mês a lançar. Sem ele, repete sem data para acabar.</summary>
        public DateOnly? MesFinal { get; set; }
    }
}
