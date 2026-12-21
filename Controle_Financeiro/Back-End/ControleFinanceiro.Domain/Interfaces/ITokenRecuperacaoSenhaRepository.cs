using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    public interface ITokenRecuperacaoSenhaRepository
    {
        Task AddAsync(TokenRecuperacaoSenha token);
        Task<TokenRecuperacaoSenha?> GetByHashAsync(string hashToken);
        Task<int> ContarDesdeAsync(int usuarioId, DateTime desde);
        Task InvalidarAbertosAsync(int usuarioId, DateTime agora);
        Task SaveAsync();
    }
}
