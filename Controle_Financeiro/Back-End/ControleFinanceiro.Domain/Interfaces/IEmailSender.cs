namespace ControleFinanceiro.Domain.Interfaces
{
    public interface IEmailSender
    {
        Task EnviarLinkRecuperacaoSenhaAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default);
        Task EnviarLinkConfirmacaoEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default);
        Task EnviarLinkTrocaEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default);

        /// <summary>Avisa o e-mail antigo de que a conta passou para outro.</summary>
        Task EnviarAvisoTrocaEmailAsync(string destinatario, string nome, CancellationToken cancellationToken = default);
    }
}
