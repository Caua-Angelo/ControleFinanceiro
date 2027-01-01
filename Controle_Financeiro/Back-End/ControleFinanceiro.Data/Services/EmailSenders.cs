using System.Globalization;
using System.Net;
using System.Net.Mail;
using System.Net.Mime;
using System.Text;
using ControleFinanceiro.Domain.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace ControleFinanceiro.Infra.Data.Services
{
    public static class EmailRecuperacaoSenha
    {
        public const string Assunto = "Recuperação de senha – Octapod";

        public static ConteudoEmail Montar(string nome, string link) => new(
            Assunto,
            nome,
            "Crie uma nova senha",
            "Recebemos um pedido para criar uma nova senha na sua conta do Octapod.",
            new BotaoEmail("Criar nova senha", link, "O link vale por 30 minutos e só pode ser usado uma vez."),
            "Se não foi você que pediu, pode ignorar este e-mail: a sua senha continua a mesma.");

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

        public static ConteudoEmail Montar(string nome, string link) => new(
            Assunto,
            nome,
            "Falta só confirmar seu e-mail",
            "Confirme o seu e-mail para começar a usar o Octapod.",
            new BotaoEmail("Confirmar e-mail", link, "O link vale por 24 horas e só pode ser usado uma vez."),
            "Se não foi você que criou essa conta, pode ignorar este e-mail.");
    }

    public static class EmailTroca
    {
        public const string Assunto = "Confirme seu novo e-mail – Octapod";
        public const string AssuntoAviso = "O e-mail da sua conta foi trocado – Octapod";

        public static ConteudoEmail Montar(string nome, string link) => new(
            Assunto,
            nome,
            "Confirme seu novo e-mail",
            "Recebemos um pedido para usar este e-mail na sua conta do Octapod.",
            new BotaoEmail("Confirmar e-mail", link, "O link vale por 24 horas e só pode ser usado uma vez."),
            "Se não foi você que pediu, pode ignorar este e-mail: nada muda.");

        public static ConteudoEmail MontarAviso(string nome) => new(
            AssuntoAviso,
            nome,
            "O e-mail da sua conta foi trocado",
            "O e-mail da sua conta do Octapod foi trocado. A partir de agora, entre com o e-mail novo e a mesma senha.",
            Botao: null,
            "Se não foi você, responda a este e-mail.");
    }

    public static class EmailLembreteVencimento
    {
        private static readonly string[] DiasDaSemana =
            ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

        // Montado à mão porque a imagem da API pode rodar sem os dados de cultura do sistema.
        private static readonly NumberFormatInfo Real = new() { NumberDecimalSeparator = ",", NumberGroupSeparator = "." };

        public static string Reais(decimal valor) => Valor(valor, null);

        // Mesmos símbolos que o site mostra com Intl.NumberFormat("pt-BR").
        private static readonly Dictionary<string, string> Simbolos = new()
        {
            ["BRL"] = "R$",
            ["USD"] = "US$",
            ["EUR"] = "€",
            ["GBP"] = "£",
        };

        /// <summary>Valor na moeda da conta, no formato brasileiro: "US$ 1.234,56". Moeda nula ou desconhecida vale real.</summary>
        public static string Valor(decimal valor, string? moeda) =>
            $"{Simbolos.GetValueOrDefault(moeda ?? "BRL", "R$")} {valor.ToString("N2", Real)}";

        public static string Dia(DateOnly data) => $"{DiasDaSemana[(int)data.DayOfWeek]}, {data:dd/MM}";

        public static ConteudoEmail Montar(string nome, LembreteDeVencimento lembrete)
        {
            var dia = Dia(lembrete.Pagamento);
            var data = lembrete.Pagamento.ToString("dd/MM");
            var faturas = lembrete.Faturas;
            string assunto, mensagem;
            if (faturas.Count == 1)
            {
                assunto = $"Fatura do {faturas[0].Cartao} para pagar em {data} – Octapod";
                mensagem = $"A fatura do {faturas[0].Cartao} se paga na {dia}, e faltam {Valor(faturas[0].Falta, lembrete.Moeda)}.";
            }
            else
            {
                assunto = $"{faturas.Count} faturas para pagar em {data} – Octapod";
                var partes = faturas.Select(f => $"{f.Cartao}, faltam {Valor(f.Falta, lembrete.Moeda)}").ToList();
                mensagem = $"Estas faturas se pagam na {dia}: {string.Join("; ", partes.Take(partes.Count - 1))}; e {partes[^1]}.";
            }

            return new ConteudoEmail(
                assunto,
                nome,
                $"Fatura para pagar em {data}",
                mensagem,
                new BotaoEmail("Ver na aba Cartões", lembrete.LinkCartoes,
                    "O valor vem das compras lançadas no Octapod. Juros e anuidade não entram."),
                "Já pagou? Registre o pagamento na aba Cartões para o limite ficar certo.",
                lembrete.LinkDesligar);
        }
    }

    public static class EmailContato
    {
        // O nome entra no assunto para cada pessoa ter a sua conversa na caixa de entrada.
        public static string Assunto(MensagemDeContato contato) => $"{contato.Assunto} de {contato.Nome} – Contato do Octapod";

        public static string Texto(MensagemDeContato contato) =>
            $"Nome: {contato.Nome}\nE-mail: {contato.Email}\nAssunto: {contato.Assunto}\n\n{contato.Mensagem}\n\n--\nEnviada pela página de contato. Responder a este e-mail responde à pessoa.\n";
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

        public MailMessage MontarMensagem(string destinatario, ConteudoEmail conteudo)
        {
            var mensagem = MontarTexto(destinatario, conteudo.Assunto, conteudo.Texto());

            var respostaPara = _config["Email:ReplyTo"];
            if (!string.IsNullOrWhiteSpace(respostaPara))
                mensagem.ReplyToList.Add(respostaPara);

            // O texto vai primeiro e o HTML depois: o programa de e-mail mostra a última versão que entende.
            var html = conteudo.Html(_config["Frontend:BaseUrl"] ?? "http://localhost:5173");
            mensagem.AlternateViews.Add(AlternateView.CreateAlternateViewFromString(html, Encoding.UTF8, MediaTypeNames.Text.Html));
            return mensagem;
        }

        /// <summary>Só texto: o que a pessoa escreveu nunca é interpretado como HTML.</summary>
        public MailMessage MontarContato(string destinatario, MensagemDeContato contato)
        {
            var mensagem = MontarTexto(destinatario, EmailContato.Assunto(contato), EmailContato.Texto(contato));
            mensagem.ReplyToList.Add(contato.Email);
            return mensagem;
        }

        private MailMessage MontarTexto(string destinatario, string assunto, string texto)
        {
            var remetente = _config["Email:From"]
                ?? throw new InvalidOperationException("Email:From não configurado.");
            var nomeRemetente = _config["Email:FromName"] ?? "Octapod";

            var mensagem = new MailMessage
            {
                From = new MailAddress(remetente, nomeRemetente),
                Subject = assunto,
                Body = texto,
                IsBodyHtml = false,
                BodyEncoding = Encoding.UTF8,
                SubjectEncoding = Encoding.UTF8,
            };
            mensagem.To.Add(destinatario);
            return mensagem;
        }

        public Task EnviarLinkRecuperacaoSenhaAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default) =>
            EnviarAsync(destinatario, EmailRecuperacaoSenha.Montar(nome, link), cancellationToken);

        public Task EnviarLinkConfirmacaoEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default) =>
            EnviarAsync(destinatario, EmailConfirmacao.Montar(nome, link), cancellationToken);

        public Task EnviarLinkTrocaEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default) =>
            EnviarAsync(destinatario, EmailTroca.Montar(nome, link), cancellationToken);

        public Task EnviarAvisoTrocaEmailAsync(string destinatario, string nome, CancellationToken cancellationToken = default) =>
            EnviarAsync(destinatario, EmailTroca.MontarAviso(nome), cancellationToken);

        public Task EnviarLembreteVencimentoAsync(string destinatario, string nome, LembreteDeVencimento lembrete, CancellationToken cancellationToken = default) =>
            EnviarAsync(destinatario, EmailLembreteVencimento.Montar(nome, lembrete), cancellationToken);

        public Task EnviarContatoAsync(string destinatario, MensagemDeContato contato, CancellationToken cancellationToken = default) =>
            EnviarAsync(MontarContato(destinatario, contato), cancellationToken);

        private Task EnviarAsync(string destinatario, ConteudoEmail conteudo, CancellationToken cancellationToken) =>
            EnviarAsync(MontarMensagem(destinatario, conteudo), cancellationToken);

        private async Task EnviarAsync(MailMessage montada, CancellationToken cancellationToken)
        {
            using var mensagem = montada;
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

        public Task EnviarLembreteVencimentoAsync(string destinatario, string nome, LembreteDeVencimento lembrete, CancellationToken cancellationToken = default) =>
            RegistrarAsync("lembrete de vencimento", destinatario, "nenhum");

        public Task EnviarContatoAsync(string destinatario, MensagemDeContato contato, CancellationToken cancellationToken = default) =>
            RegistrarAsync("contato", destinatario, "nenhum");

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
