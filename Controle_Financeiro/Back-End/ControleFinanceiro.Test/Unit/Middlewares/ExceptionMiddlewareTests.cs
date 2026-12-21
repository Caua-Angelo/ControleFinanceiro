using ControleFinanceiro.API.Middlewares;
using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using System.Text;

namespace ControleFinanceiro.Test.Unit.Middlewares;

public class ExceptionMiddlewareTests
{
    private static async Task<string> RodarAsync(string path, string body, Exception erro)
    {
        var logger = new ListaLogger<ExceptionMiddleware>();
        var middleware = new ExceptionMiddleware(_ => throw erro, logger);
        var context = new DefaultHttpContext();
        context.Request.Method = "POST";
        context.Request.Path = path;
        context.Request.Body = new MemoryStream(Encoding.UTF8.GetBytes(body));
        context.Response.Body = new MemoryStream();

        await middleware.InvokeAsync(context);

        return logger.Tudo;
    }

    [Fact]
    public async Task LoginComSenhaErrada_LogMostraRotaSemSenhaNemEmail()
    {
        var log = await RodarAsync("/api/auth/login",
            """{"email":"fulano@exemplo.com","senha":"MinhaSenhaSecreta"}""",
            new UnauthorizedAccessException("Credenciais inválidas."));

        log.Should().Contain("/api/auth/login").And.Contain("Credenciais inválidas.");
        log.Should().NotContain("MinhaSenhaSecreta").And.NotContain("fulano@exemplo.com");
    }

    [Fact]
    public async Task TrocaComTokenInvalido_LogSemTokenNemNovaSenha()
    {
        var log = await RodarAsync("/api/auth/redefinir-senha",
            """{"Token":"TokenMuitoSecreto123","NovaSenha":"NovaSenhaSecreta"}""",
            new DomainExceptionValidation("Link inválido ou expirado. Peça um novo."));

        log.Should().Contain("Link inválido ou expirado.");
        log.Should().NotContain("TokenMuitoSecreto123").And.NotContain("NovaSenhaSecreta");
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
