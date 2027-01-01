namespace ControleFinanceiro.Domain.Interfaces
{
    /// <summary>De onde vêm os preços e os logos. Falha com exceção.</summary>
    public interface IFonteDeCotacoes
    {
        Task<IReadOnlyCollection<AtivoCotado>> BuscarAsync(CancellationToken cancellationToken);

        /// <summary>O logo em SVG, ou nulo quando a fonte não tem.</summary>
        Task<byte[]?> BuscarLogoAsync(string codigo, CancellationToken cancellationToken);
    }

    public record AtivoCotado(string Codigo, decimal Preco, bool TemLogo);
}
