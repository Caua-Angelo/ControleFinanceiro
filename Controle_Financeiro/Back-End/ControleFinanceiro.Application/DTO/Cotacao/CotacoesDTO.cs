namespace ControleFinanceiro.Application.DTO.Cotacao
{
    public class CotacoesDTO
    {
        /// <summary>Quando os preços foram buscados. Vazio quando nunca deu para buscar.</summary>
        public DateTimeOffset? BuscadosEm { get; set; }

        /// <summary>Último preço de cada ativo da B3, em reais, pelo código.</summary>
        public IReadOnlyDictionary<string, decimal> Precos { get; set; } = new Dictionary<string, decimal>();

        /// <summary>Códigos sem logo da empresa.</summary>
        public IReadOnlyCollection<string> SemLogo { get; set; } = [];
    }
}
