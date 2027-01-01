using ControleFinanceiro.API.Middlewares;
using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using System.Text;

namespace ControleFinanceiro.Test.Unit.Middlewares;

public class ExceptionMiddlewareTests
{
    private static async Task<string> RodarAsync(string path, string body, Exception erro) =>
        (await ResponderAsync(path, body, erro)).Log;

    private static async Task<(int Status, string Corpo, string Log)> ResponderAsync(string path, string body, Exception erro)
    {
        var logger = new ListaLogger<ExceptionMiddleware>();
        var middleware = new ExceptionMiddleware(_ => throw erro, logger);
        var context = new DefaultHttpContext();
        context.Request.Method = "POST";
        context.Request.Path = path;
        context.Request.Body = new MemoryStream(Encoding.UTF8.GetBytes(body));
        context.Response.Body = new MemoryStream();

        await middleware.InvokeAsync(context);

        context.Response.Body.Position = 0;
        var corpo = await new StreamReader(context.Response.Body).ReadToEndAsync();
        return (context.Response.StatusCode, corpo, logger.Tudo);
    }

    public static TheoryData<Exception, int> ErrosDoSistema => new()
    {
        { new DomainExceptionValidation("Mensagem para o usuario"), 400 },
        { new DadoInvalidoException("Mensagem para o usuario"), 400 },
        { new NaoAutorizadoException("Mensagem para o usuario"), 401 },
        { new ForbiddenException("Mensagem para o usuario"), 403 },
        { new NaoEncontradoException("Mensagem para o usuario"), 404 },
        { new OperacaoInvalidaException("Mensagem para o usuario"), 409 },
    };

    [Theory]
    [MemberData(nameof(ErrosDoSistema))]
    public async Task ErroDoSistema_MostraAMensagem(Exception erro, int status)
    {
        var resposta = await ResponderAsync("/api/transacao", "{}", erro);

        resposta.Status.Should().Be(status);
        resposta.Corpo.Should().Contain("Mensagem para o usuario");
    }

    public static TheoryData<Exception> ErrosDoFramework => new()
    {
        new InvalidOperationException("Detalhe tecnico"),
        new ArgumentException("Detalhe tecnico"),
        new ArgumentNullException("cartao", "Detalhe tecnico"),
        new UnauthorizedAccessException("Detalhe tecnico"),
        new KeyNotFoundException("Detalhe tecnico"),
        new Exception("Detalhe tecnico"),
    };

    [Theory]
    [MemberData(nameof(ErrosDoFramework))]
    public async Task ErroDoFramework_EscondeODetalheEGuardaNoLog(Exception erro)
    {
        var resposta = await ResponderAsync("/api/transacao", "{}", erro);

        resposta.Status.Should().Be(500);
        resposta.Corpo.Should().Contain("Algo deu errado do nosso lado. Tente de novo em alguns minutos.").And.NotContain("Detalhe tecnico");
        resposta.Log.Should().Contain("Detalhe tecnico");
    }

    [Fact]
    public async Task LoginComSenhaErrada_LogMostraRotaSemSenhaNemEmail()
    {
        var log = await RodarAsync("/api/auth/login",
            """{"email":"fulano@exemplo.com","senha":"MinhaSenhaSecreta"}""",
            new NaoAutorizadoException("E-mail ou senha incorretos."));

        log.Should().Contain("/api/auth/login").And.Contain("E-mail ou senha incorretos.");
        log.Should().NotContain("MinhaSenhaSecreta").And.NotContain("fulano@exemplo.com");
    }

    [Fact]
    public async Task LoginPeloGoogleRecusado_LogSemOCodigoNemOsSegredos()
    {
        var log = await RodarAsync("/api/auth/google",
            """{"codigo":"codigo-secreto","verificador":"verificador-secreto","nonce":"nonce-secreto","site":"https://octapod.com.br"}""",
            new DadoInvalidoException("Não foi possível entrar pelo Google."));

        log.Should().Contain("/api/auth/google").And.NotContain("-secreto");
    }

    [Fact]
    public async Task TrocaComTokenInvalido_LogSemTokenNemNovaSenha()
    {
        var log = await RodarAsync("/api/auth/redefinir-senha",
            """{"Token":"TokenMuitoSecreto123","NovaSenha":"NovaSenhaSecreta"}""",
            new DomainExceptionValidation("Este link não vale mais: ele venceu ou já foi usado. Peça um novo."));

        log.Should().Contain("Este link não vale mais");
        log.Should().NotContain("TokenMuitoSecreto123").And.NotContain("NovaSenhaSecreta");
    }

    [Fact]
    public async Task SemErro_NaoLeOCorpo()
    {
        var context = new DefaultHttpContext();
        context.Request.Body = new MemoryStream(Encoding.UTF8.GetBytes("{}"));

        await new ExceptionMiddleware(_ => Task.CompletedTask, new ListaLogger<ExceptionMiddleware>()).InvokeAsync(context);

        context.Request.Body.Position.Should().Be(0);
    }

    [Fact]
    public async Task CorpoAcimaDe16KB_LogGuardaSoOTamanho()
    {
        var log = await RodarAsync("/api/transacoes", $$"""{"descricao":"{{new string('x', 17_000)}}"}""",
            new DadoInvalidoException("Mensagem para o usuario"));

        log.Should().Contain("corpo com mais de 16384 bytes").And.NotContain("xxxx");
    }

    [Fact]
    public void DeserializarBody_MascaraCamposAninhadosEMantemOsOutros()
    {
        var resultado = ExceptionMiddleware.DeserializarBody(
            """{"descricao":"Mercado","usuario":{"Email":"a@b.com","confirmacaoSenha":"x"},"lista":[{"senha":"y"}]}""");

        resultado.Should().Contain("Mercado").And.NotContain("a@b.com").And.NotContain("\"x\"").And.NotContain("\"y\"");
    }

    [Fact]
    public void DeserializarBody_CorpoNaoJson_RegistraSoOTamanho()
    {
        ExceptionMiddleware.DeserializarBody("senha=abc123").Should().Be("[corpo não JSON com 12 caracteres]");
    }
}
