using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    /// <summary>O que a API confere no banco a cada requisição com login.</summary>
    public record SessaoUsuario(int Versao, bool EmailConfirmado, bool Bloqueada, DateOnly? UltimoAcesso);

    /// <summary>O que o dono do site vê de cada conta. Nada do que a pessoa lançou, só a quantidade.</summary>
    public record ContaResumo(
        int Id, string Nome, string Email, DateTime? CriadoEm, bool EmailConfirmado, bool TemSenha, bool EntraComGoogle, int Lancamentos,
        bool Bloqueada, DateOnly? UltimoAcesso);

    public interface IUsuarioRepository
    {
        Task<IEnumerable<Usuario>> ListAsync();

        /// <summary>Todas as contas, da mais nova para a mais antiga, com as sem data de cadastro no fim.</summary>
        Task<List<ContaResumo>> ListarContasAsync(CancellationToken cancellationToken = default);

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

        /// <summary>Guarda o dia de uso da conta, sem mexer no resto dela.</summary>
        Task RegistrarAcessoAsync(int id, DateOnly dia);
    }
}
