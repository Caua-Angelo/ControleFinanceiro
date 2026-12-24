using ControleFinanceiro.Application.DTO.Meta;

namespace ControleFinanceiro.Application.Interfaces
{
    public interface IMetaService
    {
        Task<IEnumerable<MetaDTO>> ListarAsync(int usuarioId);
        Task<MetaDTO> CriarAsync(MetaSalvarDTO dto, int usuarioId);
        Task<MetaDTO> AlterarAsync(int id, MetaSalvarDTO dto, int usuarioId);
        Task<MetaDTO> GuardarAsync(int id, decimal valor, int usuarioId);
        Task<MetaDTO> RetirarAsync(int id, decimal valor, int usuarioId);
        Task ExcluirAsync(int id, int usuarioId);
    }
}
