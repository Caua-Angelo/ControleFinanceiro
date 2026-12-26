using ControleFinanceiro.Application.DTO.Usuario;

namespace ControleFinanceiro.Application.Interfaces
{
    public interface IUsuarioService
    {
        Task<UsuarioConsultarDTO> GetByIdAsync(int id);

        Task<UsuarioConsultarDTO> AddAsync(UsuarioIncluirDTO dto);
        Task<UsuarioConsultarDTO> UpdateAsync(int id, UsuarioAlterarDTO dto);
        Task SalvarTemaAsync(int id, string tema);
        Task SalvarProximaFaturaAsync(int id, bool mostrar);
        Task DeleteAsync(int id);
    }
}
