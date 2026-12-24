using System.Net;
using System.Net.Mail;
using ControleFinanceiro.Domain.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace ControleFinanceiro.Infra.Data.Services
{
    public static class EmailRecuperacaoSenha
    {
        public const string Assunto = "Recuperação de senha – Octapod";

        public static string Corpo(string nome, string link) =>
            $"""
            Olá, {nome}!

            Recebemos um pedido para criar uma nova senha na sua conta do Octapod.
            Para criar a nova senha, abra o link abaixo. Ele vale por 30 minutos e só pode ser usado uma vez:

            {link}

            Se não foi você que pediu, pode ignorar este e-mail: a sua senha continua a mesma.
            """;

        public static string MascararEmail(string email)
        {
            var arroba = email.IndexOf('@');
            if (arroba <= 0) return "***";
            return $"{email[0]}***{email[arroba..]}";
        }

        public static string MascararLink(string link)
        {
            var inicio = link.IndexOf("token=", StringComparison.Ordinal);
            if (inicio < 0) return link;
            var token = link[(inicio + 6)..];
            var final = token.Length > 4 ? token[^4..] : string.Empty;
            return $"{link[..(inicio + 6)]}…{final}";
        }
    }

    public static class EmailConfirmacao
    {
        public const string Assunto = "Confirme seu e-mail – Octapod";

        public static string Corpo(string nome, string link) =>
            $"""
            Olá, {nome}!

            Falta só confirmar o seu e-mail para usar o Octapod.
            Abra o link abaixo e clique em "Confirmar e-mail". Ele vale por 24 horas e só pode ser usado uma vez:

            {link}

            Se não foi você que criou essa conta, pode ignorar este e-mail.
            """;
    }

    public static class EmailTroca
    {
        public const string Assunto = "Confirme seu novo e-mail – Octapod";
        public const string AssuntoAviso = "O e-mail da sua conta foi trocado – Octapod";

        public static string Corpo(string nome, string link) =>
            $"""
            Olá, {nome}!

            Recebemos um pedido para usar este e-mail na sua conta do Octapod.
            Para concluir a troca, abra o link abaixo e clique em "Confirmar e-mail". Ele vale por 24 horas e só pode ser usado uma vez:

            {link}

            Se não foi você que pediu, pode ignorar este e-mail: nada muda.
            """;

        public static string CorpoAviso(string nome) =>
            $"""
            Olá, {nome}!

            O e-mail da sua conta do Octapod foi trocado. A partir de agora, entre com o e-mail novo e a mesma senha.

            Se não foi você, responda a este e-mail.
            """;
    }

    /// <summary>
    /// Envia por SMTP (Brevo em produção). Com Email:PickupDirectory, grava o e-mail como arquivo .eml
    /// nessa pasta em vez de enviar, para testes locais.
    /// </summary>
    public class SmtpEmailSender : IEmailSender
    {
        private readonly IConfiguration _config;

        public SmtpEmailSender(IConfiguration config)
        {
            _config = config;
        }

        public MailMessage MontarMensagem(string destinatario, string assunto, string corpo)
        {
            var remetente = _config["Email:From"]
                ?? throw new InvalidOperationException("Email:From não configurado.");
            var nomeRemetente = _config["Email:FromName"] ?? "Octapod";

            var mensagem = new MailMessage
            {
                From = new MailAddress(remetente, nomeRemetente),
                Subject = assunto,
                Body = corpo,
                IsBodyHtml = false,
                BodyEncoding = System.Text.Encoding.UTF8,
                SubjectEncoding = System.Text.Encoding.UTF8,
            };
            mensagem.To.Add(destinatario);
            return mensagem;
        }

        public Task EnviarLinkRecuperacaoSenhaAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default) =>
            EnviarAsync(destinatario, EmailRecuperacaoSenha.Assunto, EmailRecuperacaoSenha.Corpo(nome, link), cancellationToken);

        public Task EnviarLinkConfirmacaoEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default) =>
            EnviarAsync(destinatario, EmailConfirmacao.Assunto, EmailConfirmacao.Corpo(nome, link), cancellationToken);

        public Task EnviarLinkTrocaEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default) =>
            EnviarAsync(destinatario, EmailTroca.Assunto, EmailTroca.Corpo(nome, link), cancellationToken);

        public Task EnviarAvisoTrocaEmailAsync(string destinatario, string nome, CancellationToken cancellationToken = default) =>
            EnviarAsync(destinatario, EmailTroca.AssuntoAviso, EmailTroca.CorpoAviso(nome), cancellationToken);

        private async Task EnviarAsync(string destinatario, string assunto, string corpo, CancellationToken cancellationToken)
        {
            using var mensagem = MontarMensagem(destinatario, assunto, corpo);
            using var cliente = new SmtpClient();

            var pasta = _config["Email:PickupDirectory"];
            if (!string.IsNullOrWhiteSpace(pasta))
            {
                Directory.CreateDirectory(pasta);
                cliente.DeliveryMethod = SmtpDeliveryMethod.SpecifiedPickupDirectory;
                cliente.PickupDirectoryLocation = Path.GetFullPath(pasta);
            }
            else
            {
                cliente.Host = _config["Email:Host"]!;
                cliente.Port = int.TryParse(_config["Email:Port"], out var porta) ? porta : 587;
                cliente.EnableSsl = true;
                cliente.Credentials = new NetworkCredential(_config["Email:User"], _config["Email:Password"]);
            }

            await cliente.SendMailAsync(mensagem, cancellationToken);
        }
    }

    /// <summary>
    /// Usado quando não há SMTP configurado: não envia nada e registra só dados mascarados.
    /// </summary>
    public class LogEmailSender : IEmailSender
    {
        private readonly ILogger<LogEmailSender> _logger;

        public LogEmailSender(ILogger<LogEmailSender> logger)
        {
            _logger = logger;
        }

        public Task EnviarLinkRecuperacaoSenhaAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default) =>
            RegistrarAsync("recuperação de senha", destinatario, link);

        public Task EnviarLinkConfirmacaoEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default) =>
            RegistrarAsync("confirmação", destinatario, link);

        public Task EnviarLinkTrocaEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default) =>
            RegistrarAsync("troca de e-mail", destinatario, link);

        public Task EnviarAvisoTrocaEmailAsync(string destinatario, string nome, CancellationToken cancellationToken = default) =>
            RegistrarAsync("aviso de troca de e-mail", destinatario, "nenhum");

        private Task RegistrarAsync(string tipo, string destinatario, string link)
        {
            _logger.LogWarning(
                "E-mail de {Tipo} não enviado (SMTP não configurado). Destinatário {Destinatario}, link {Link}.",
                tipo,
                EmailRecuperacaoSenha.MascararEmail(destinatario),
                EmailRecuperacaoSenha.MascararLink(link));
            return Task.CompletedTask;
        }
    }

    public static class EmailSenderFactory
    {
        public static bool UsaSmtp(IConfiguration config) =>
            !string.IsNullOrWhiteSpace(config["Email:Host"]) || !string.IsNullOrWhiteSpace(config["Email:PickupDirectory"]);
    }
}
