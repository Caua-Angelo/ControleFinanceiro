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

    [Fact]
    public void MontarMensagem_TemRemetenteAssuntoELinkComAvisos()
    {
        var sender = new SmtpEmailSender(Config(new()
        {
            ["Email:From"] = "remetente@exemplo.com",
            ["Email:FromName"] = "Octapod",
        }));

        using var mensagem = sender.MontarMensagem(
            "fulano@exemplo.com", EmailRecuperacaoSenha.Assunto, EmailRecuperacaoSenha.Corpo("Fulano", Link));

        mensagem.From!.Address.Should().Be("remetente@exemplo.com");
        mensagem.To.Single().Address.Should().Be("fulano@exemplo.com");
        mensagem.Subject.Should().Be("Recuperação de senha – Octapod");
        mensagem.Body.Should().Contain(Link).And.Contain("30 minutos").And.Contain("pode ignorar");
    }

    [Fact]
    public void EmailConfirmacao_TemLinkValidadeEAvisoParaIgnorar()
    {
        EmailConfirmacao.Assunto.Should().Be("Confirme seu e-mail – Octapod");
        EmailConfirmacao.Corpo("Fulano", Link).Should()
            .Contain("Fulano").And.Contain(Link).And.Contain("24 horas").And.Contain("pode ignorar");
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
    public async Task EmailTroca_TemLinkEValidade_EOLogNaoRegistraDadosInteiros()
    {
        EmailTroca.Corpo("Fulano", Link).Should().Contain(Link).And.Contain("24 horas").And.Contain("pode ignorar");
        EmailTroca.CorpoAviso("Fulano").Should().Contain("foi trocado").And.Contain("Se não foi você");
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
        Directory.Delete(pasta, true);
    }
}
