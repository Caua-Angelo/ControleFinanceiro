using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    public interface ITokenConfirmacaoEmailRepository
    {
        Task AddAsync(TokenConfirmacaoEmail token);
        void Remove(TokenConfirmacaoEmail token);
        Task<TokenConfirmacaoEmail?> GetByHashAsync(string hashToken);
        Task<int> ContarDaContaDesdeAsync(int usuarioId, DateTime desde);
        Task<int> ContarDesdeAsync(DateTime desde);
        Task InvalidarAnterioresAsync(TokenConfirmacaoEmail atual, DateTime agora);
        /// <summary>Cancela os pedidos de troca de e-mail em aberto. Os links de confirmação continuam valendo.</summary>
        Task InvalidarTrocasAbertasAsync(int usuarioId, DateTime agora);

        /// <summary>
        /// Apaga as contas criadas antes da data que nunca confirmaram o e-mail. Contas sem data de criação
        /// (anteriores à confirmação de e-mail) e contas com algum dado nunca são apagadas.
        /// </summary>
        Task<int> ApagarContasAbandonadasAsync(DateTime criadasAntesDe);

        Task SaveAsync();
    }
}
