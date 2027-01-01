namespace ControleFinanceiro.Domain.Interfaces
{
    public interface IEmailSender
    {
        Task EnviarLinkRecuperacaoSenhaAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default);
        Task EnviarLinkConfirmacaoEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default);
        Task EnviarLinkTrocaEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default);

        /// <summary>Avisa o e-mail antigo de que a conta passou para outro.</summary>
        Task EnviarAvisoTrocaEmailAsync(string destinatario, string nome, CancellationToken cancellationToken = default);

        /// <summary>Lembra das faturas que se pagam no mesmo dia, em um e-mail só.</summary>
        Task EnviarLembreteVencimentoAsync(string destinatario, string nome, LembreteDeVencimento lembrete, CancellationToken cancellationToken = default);

        /// <summary>Leva a mensagem da página de contato a quem cuida do site. Responder a ela responde à pessoa.</summary>
        Task EnviarContatoAsync(string destinatario, MensagemDeContato contato, CancellationToken cancellationToken = default);
    }

    /// <summary>O que a pessoa escreveu na página de contato. <c>Email</c> é o que ela digitou, sem conferência.</summary>
    public record MensagemDeContato(string Nome, string Email, string Assunto, string Mensagem);

    /// <summary>Uma fatura do lembrete: o nome do cartão e quanto falta pagar.</summary>
    public record FaturaDoLembrete(string Cartao, decimal Falta);

    /// <summary>Faturas que se pagam no mesmo dia, com o link da aba Cartões e o de desligar o lembrete. <c>Moeda</c> é a da conta; nula vale real.</summary>
    public record LembreteDeVencimento(DateOnly Pagamento, IReadOnlyList<FaturaDoLembrete> Faturas, string LinkCartoes, string LinkDesligar, string? Moeda = null);
}
