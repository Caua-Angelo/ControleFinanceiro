using ControleFinanceiro.Application.DTO.Cotacao;

namespace ControleFinanceiro.Application.Interfaces
{
    public interface ICotacaoService
    {
        Task<CotacoesDTO> ListarAsync();

        /// <summary>O logo em SVG, ou nulo quando o ativo não existe ou não tem.</summary>
        Task<byte[]?> ObterLogoAsync(string codigo);
    }
}
