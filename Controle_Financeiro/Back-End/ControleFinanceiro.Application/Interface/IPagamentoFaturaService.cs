using ControleFinanceiro.Application.DTO.PagamentoFatura;

namespace ControleFinanceiro.Application.Interfaces
{
    public interface IPagamentoFaturaService
    {
        Task<IEnumerable<PagamentoFaturaDTO>> ListarAsync(int usuarioId);
        Task<PagamentoFaturaDTO> RegistrarAsync(PagamentoFaturaIncluirDTO dto, int usuarioId);
        Task ExcluirAsync(int id, int usuarioId);
    }
}
