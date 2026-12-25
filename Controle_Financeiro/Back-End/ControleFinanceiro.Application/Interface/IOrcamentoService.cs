using ControleFinanceiro.Application.DTO.Orcamento;

namespace ControleFinanceiro.Application.Interfaces
{
    public interface IOrcamentoService
    {
        Task<IEnumerable<OrcamentoDTO>> ListarAsync(int usuarioId);

        /// <summary>Troca todos os limites da conta pelos enviados. A categoria que não veio, ou o total, fica sem limite.</summary>
        Task<IEnumerable<OrcamentoDTO>> DefinirAsync(IReadOnlyCollection<OrcamentoDTO> limites, int usuarioId);
    }
}
