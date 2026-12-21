namespace ControleFinanceiro.Application.Interfaces
{
    public interface IRecuperacaoSenhaService
    {
        Task SolicitarAsync(string email, CancellationToken cancellationToken = default);
        Task RedefinirAsync(string token, string novaSenha);
    }
}
