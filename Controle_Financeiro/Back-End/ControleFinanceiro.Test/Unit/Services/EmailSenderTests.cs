using System.Net;
using System.Net.Mail;
using System.Text;
using System.Text.RegularExpressions;
using ControleFinanceiro.Infra.Data.Services;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.Extensions.Configuration;

namespace ControleFinanceiro.Test.Unit.Services;

public class EmailSenderTests
{
    private const string Link = "https://site.test/redefinir-senha#token=AbCdEfGhIjKlMnOpQrStUvWxYz0123456789_-abcd";

    private static IConfiguration Config(Dictionary<string, string?> valores) =>
        new ConfigurationBuilder().AddInMemoryCollection(valores).Build();

    [Fact]
    public void UsaSmtp_SemHostNemPasta_DeveUsarLog()
    {
        EmailSenderFactory.UsaSmtp(Config(new())).Should().BeFalse();
    }

    [Fact]
    public void UsaSmtp_ComHostOuPasta_DeveUsarSmtp()
    {
        EmailSenderFactory.UsaSmtp(Config(new() { ["Email:Host"] = "smtp-relay.brevo.com" })).Should().BeTrue();
        EmailSenderFactory.UsaSmtp(Config(new() { ["Email:PickupDirectory"] = "emails" })).Should().BeTrue();
    }

    [Fact]
    public async Task LogEmailSender_NaoRegistraTokenCompletoNemEmailInteiro()
    {
        var logger = new ListaLogger<LogEmailSender>();

        await new LogEmailSender(logger).EnviarLinkRecuperacaoSenhaAsync("fulano@exemplo.com", "Fulano", Link);

        logger.Tudo.Should().NotContain("AbCdEfGhIjKlMnOp");
        logger.Tudo.Should().NotContain("fulano@exemplo.com");
        logger.Tudo.Should().Contain("f***@exemplo.com");
        logger.Tudo.Should().Contain("abcd");
    }

    private static SmtpEmailSender Sender(string? respostaPara = null) => new(Config(new()
    {
        ["Email:From"] = "remetente@exemplo.com",
        ["Email:FromName"] = "Octapod",
        ["Email:ReplyTo"] = respostaPara,
        ["Frontend:BaseUrl"] = "https://site.test/",
    }));

    private static string LerHtml(MailMessage mensagem)
    {
        var parte = mensagem.AlternateViews.Single();
        parte.ContentType.MediaType.Should().Be("text/html");
        using var leitor = new StreamReader(parte.ContentStream, Encoding.UTF8);
        return WebUtility.HtmlDecode(leitor.ReadToEnd());
    }

    public static TheoryData<string, string, string, string> EmailsComLink => new()
    {
        { "senha", "Recuperação de senha – Octapod", "Criar nova senha", "30 minutos" },
        { "confirmacao", "Confirme seu e-mail – Octapod", "Confirmar e-mail", "24 horas" },
        { "troca", "Confirme seu novo e-mail – Octapod", "Confirmar e-mail", "24 horas" },
    };

    private static ConteudoEmail Montar(string tipo, string nome = "Fulano") => tipo switch
    {
        "senha" => EmailRecuperacaoSenha.Montar(nome, Link),
        "confirmacao" => EmailConfirmacao.Montar(nome, Link),
        "troca" => EmailTroca.Montar(nome, Link),
        _ => EmailTroca.MontarAviso(nome),
    };

    [Theory]
    [MemberData(nameof(EmailsComLink))]
    public void MontarMensagem_ComLink_TemTextoEHtmlComOMesmoConteudo(string tipo, string assunto, string botao, string validade)
    {
        using var mensagem = Sender().MontarMensagem("fulano@exemplo.com", Montar(tipo));

        mensagem.From!.Address.Should().Be("remetente@exemplo.com");
        mensagem.To.Single().Address.Should().Be("fulano@exemplo.com");
        mensagem.Subject.Should().Be(assunto);
        mensagem.IsBodyHtml.Should().BeFalse();
        mensagem.Body.Should().Contain("Olá, Fulano!").And.Contain(Link).And.Contain(validade)
            .And.Contain("pode ignorar").And.NotContain("<");

        var html = LerHtml(mensagem);
        var semMarcas = Regex.Replace(html, "<[^>]+>", "");
        semMarcas.Should().Contain("Olá, Fulano!").And.Contain(botao).And.Contain(validade)
            .And.Contain("pode ignorar").And.Contain("Octapod").And.Contain(Link);
        // O botão e o endereço por extenso levam ao mesmo lugar.
        Regex.Count(html, Regex.Escape($"href=\"{Link}\"")).Should().Be(2);
        html.Should().Contain("src=\"https://site.test/emails/polvo.png\"");
    }

    [Fact]
    public void MontarMensagem_AvisoDeTroca_NaoTemBotao()
    {
        using var mensagem = Sender().MontarMensagem("fulano@exemplo.com", Montar("aviso"));

        mensagem.Body.Should().Contain("foi trocado").And.Contain("Se não foi você").And.NotContain("http");
        LerHtml(mensagem).Should().Contain("foi trocado").And.NotContain("class=\"botao\"").And.NotContain("Se o botão");
    }

    [Theory]
    [InlineData("senha")]
    [InlineData("confirmacao")]
    [InlineData("troca")]
    [InlineData("aviso")]
    public void Html_NomeComCodigo_ApareceComoTexto(string tipo)
    {
        var html = Montar(tipo, "<a href=\"https://golpe.test\">Clique</a>").Html("https://site.test");

        html.Should().NotContain("<a href=\"https://golpe.test").And.Contain("&lt;a href=&quot;https://golpe.test&quot;&gt;");
    }

    [Fact]
    public void MontarMensagem_ReplyTo_SoComAConfiguracao()
    {
        using var sem = Sender().MontarMensagem("fulano@exemplo.com", Montar("aviso"));
        using var com = Sender("contato@exemplo.com").MontarMensagem("fulano@exemplo.com", Montar("aviso"));

        sem.ReplyToList.Should().BeEmpty();
        com.ReplyToList.Single().Address.Should().Be("contato@exemplo.com");
    }

    [Fact]
    public async Task LogEmailSender_Confirmacao_NaoRegistraTokenNemEmailInteiros()
    {
        var logger = new ListaLogger<LogEmailSender>();

        await new LogEmailSender(logger).EnviarLinkConfirmacaoEmailAsync("fulano@exemplo.com", "Fulano", Link);

        logger.Tudo.Should().Contain("confirmação").And.Contain("f***@exemplo.com");
        logger.Tudo.Should().NotContain("AbCdEfGhIjKlMnOp").And.NotContain("fulano@exemplo.com");
    }

    [Fact]
    public async Task LogEmailSender_Troca_NaoRegistraDadosInteiros()
    {
        var logger = new ListaLogger<LogEmailSender>();

        await new LogEmailSender(logger).EnviarLinkTrocaEmailAsync("fulano@exemplo.com", "Fulano", Link);
        await new LogEmailSender(logger).EnviarAvisoTrocaEmailAsync("fulano@exemplo.com", "Fulano");

        logger.Mensagens.Should().HaveCount(2);
        logger.Tudo.Should().NotContain("AbCdEfGhIjKlMnOp").And.NotContain("fulano@exemplo.com");
    }

    [Fact]
    public async Task SmtpEmailSender_ComPasta_GravaOEmailComoArquivo()
    {
        var pasta = Path.Combine(Path.GetTempPath(), "cf-emails-" + Guid.NewGuid());
        var sender = new SmtpEmailSender(Config(new()
        {
            ["Email:From"] = "remetente@exemplo.com",
            ["Email:PickupDirectory"] = pasta,
        }));

        await sender.EnviarLinkRecuperacaoSenhaAsync("fulano@exemplo.com", "Fulano", Link);

        var arquivos = Directory.GetFiles(pasta, "*.eml");
        arquivos.Should().HaveCount(1);
        File.ReadAllText(arquivos[0]).Should()
            .Contain("multipart/alternative").And.Contain("text/plain").And.Contain("text/html");
        Directory.Delete(pasta, true);
    }
}
