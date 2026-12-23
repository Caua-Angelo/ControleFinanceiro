namespace ControleFinanceiro.Application.DTO.Recorrencia
{
    public class RecorrenciaAtualizarDTO
    {
        public string Descricao { get; set; } = string.Empty;
        public decimal Valor { get; set; }
        public int CategoriaId { get; set; }
        public int? CartaoId { get; set; }
        public int DiaDoMes { get; set; }
        public DateOnly? MesFinal { get; set; }
    }
}
