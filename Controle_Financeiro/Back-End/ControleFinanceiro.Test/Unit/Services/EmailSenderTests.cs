using System.Net;
using System.Net.Mail;
using System.Text;
using System.Text.RegularExpressions;
using ControleFinanceiro.Domain.Interfaces;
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

    private static readonly MensagemDeContato Contato =
        new("Ana Souza", "ana@exemplo.com", "Problema", "<b>Fatura</b> errada\nno Nubank");

    [Fact]
    public void MontarContato_VaiSoEmTextoEARespostaVaiParaAPessoa()
    {
        using var mensagem = Sender("contato@exemplo.com").MontarContato("dono@exemplo.com", Contato);

        mensagem.Subject.Should().Be("Problema de Ana Souza – Contato do Octapod");
        mensagem.To.Single().Address.Should().Be("dono@exemplo.com");
        mensagem.From!.Address.Should().Be("remetente@exemplo.com");
        mensagem.ReplyToList.Single().Address.Should().Be("ana@exemplo.com");
        mensagem.IsBodyHtml.Should().BeFalse();
        mensagem.AlternateViews.Should().BeEmpty();
        mensagem.Body.Should().Contain("E-mail: ana@exemplo.com").And.Contain("<b>Fatura</b> errada\nno Nubank");
    }

    [Fact]
    public async Task LogEmailSender_Contato_NaoRegistraOQueAPessoaEscreveu()
    {
        var logger = new ListaLogger<LogEmailSender>();

        await new LogEmailSender(logger).EnviarContatoAsync("dono@exemplo.com", Contato);

        logger.Tudo.Should().Contain("contato");
        logger.Tudo.Should().NotContain("Ana").And.NotContain("ana@exemplo.com").And.NotContain("Fatura").And.NotContain("dono@exemplo.com");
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

    private static LembreteDeVencimento Lembrete(params FaturaDoLembrete[] faturas) => new(
        new DateOnly(2027, 1, 11),
        faturas,
        "https://site.test/?aba=cartoes&fatura=2027-01",
        "https://site.test/desligar-lembrete#token=7.assinatura");

    [Fact]
    public void Lembrete_UmCartao_TrazCartaoDataValorEDeOndeVem()
    {
        using var mensagem = Sender().MontarMensagem("fulano@exemplo.com",
            EmailLembreteVencimento.Montar("Fulano", Lembrete(new FaturaDoLembrete("Nubank", 1500m))));

        mensagem.Subject.Should().Be("Fatura do Nubank para pagar em 11/01 – Octapod");
        var html = LerHtml(mensagem);
        foreach (var texto in new[] { mensagem.Body, html })
        {
            texto.Should().Contain("A fatura do Nubank se paga na segunda-feira, 11/01, e faltam R$ 1.500,00.")
                .And.Contain("O valor vem das compras lançadas no Octapod")
                .And.Contain("https://site.test/?aba=cartoes&fatura=2027-01")
                .And.Contain("https://site.test/desligar-lembrete#token=7.assinatura");
        }
        html.Should().Contain("Ver na aba Cartões").And.Contain("Desligar o lembrete");
    }

    [Fact]
    public void Lembrete_DoisCartoesNoMesmoDia_VaoNoMesmoEmail()
    {
        var conteudo = EmailLembreteVencimento.Montar("Fulano",
            Lembrete(new FaturaDoLembrete("Inter", 89.9m), new FaturaDoLembrete("Nubank", 1234567.8m)));

        conteudo.Assunto.Should().Be("2 faturas para pagar em 11/01 – Octapod");
        conteudo.Texto().Should().Contain(
            "Estas faturas se pagam na segunda-feira, 11/01: Inter, faltam R$ 89,90; e Nubank, faltam R$ 1.234.567,80.");
    }

    [Theory]
    [InlineData(null, "R$ 1.234,50")]
    [InlineData("BRL", "R$ 1.234,50")]
    [InlineData("USD", "US$ 1.234,50")]
    [InlineData("EUR", "€ 1.234,50")]
    [InlineData("GBP", "£ 1.234,50")]
    public void Lembrete_UsaAMoedaDaConta(string? moeda, string valor)
    {
        var conteudo = EmailLembreteVencimento.Montar("Fulano",
            Lembrete(new FaturaDoLembrete("Nubank", 1234.5m)) with { Moeda = moeda });

        conteudo.Texto().Should().Contain($"e faltam {valor}.");
    }

    [Fact]
    public void OutrosEmails_NaoTemLinkDeDesligar()
    {
        Montar("senha").Texto().Should().NotContain("Para não receber mais");
        Montar("senha").Html("https://site.test").Should().NotContain("Desligar o lembrete");
    }

    [Fact]
    public async Task LogEmailSender_Lembrete_NaoRegistraEmailInteiroNemLinks()
    {
        var logger = new ListaLogger<LogEmailSender>();

        await new LogEmailSender(logger).EnviarLembreteVencimentoAsync("fulano@exemplo.com", "Fulano", Lembrete(new FaturaDoLembrete("Nubank", 10m)));

        logger.Tudo.Should().Contain("lembrete de vencimento").And.Contain("f***@exemplo.com");
        logger.Tudo.Should().NotContain("fulano@exemplo.com").And.NotContain("token=7");
    }
}
