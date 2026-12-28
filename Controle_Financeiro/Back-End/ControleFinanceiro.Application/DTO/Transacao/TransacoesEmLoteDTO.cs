namespace ControleFinanceiro.Application.DTO.Transacao
{
    /// <summary>Transações escolhidas na lista para excluir de uma vez.</summary>
    public class TransacoesExcluirDTO
    {
        public List<int> Ids { get; set; } = [];
    }

    /// <summary>Transações escolhidas na lista e a categoria nova de todas.</summary>
    public class TransacoesTrocarCategoriaDTO
    {
        public List<int> Ids { get; set; } = [];

        public int CategoriaId { get; set; }
    }
}
