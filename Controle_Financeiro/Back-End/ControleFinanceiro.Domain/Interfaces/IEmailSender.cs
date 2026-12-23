namespace ControleFinanceiro.Domain.Interfaces
{
    public interface IEmailSender
    {
        Task EnviarLinkRecuperacaoSenhaAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default);
        Task EnviarLinkConfirmacaoEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default);
    }
}
