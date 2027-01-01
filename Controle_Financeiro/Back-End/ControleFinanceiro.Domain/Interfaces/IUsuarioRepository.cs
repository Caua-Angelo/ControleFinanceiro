using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    /// <summary>O que a API confere no banco a cada requisição com login.</summary>
    public record SessaoUsuario(int Versao, bool EmailConfirmado);

    public interface IUsuarioRepository
    {
        Task<IEnumerable<Usuario>> ListAsync();
        Task<Usuario?> GetByIdAsync(int id);
        Task AddAsync(Usuario usuario);
        Task<Usuario?> GetByIdTrackedAsync(int id);
        Task UpdateAsync(Usuario usuario);
        /// <summary>Apaga e salva a conta com todos os dados dela, tudo ou nada.</summary>
        Task ExcluirComTudoAsync(Usuario usuario);

        Task SaveAsync();

        Task<Usuario?> GetByEmailAsync(string email);

        Task<Usuario?> GetByGoogleIdAsync(string googleId);

        Task<SessaoUsuario?> GetSessaoAsync(int id);
        
    }
}
