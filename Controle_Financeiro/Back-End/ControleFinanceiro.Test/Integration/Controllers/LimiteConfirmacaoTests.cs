using System.Net;
using System.Net.Http.Json;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class LimiteConfirmacaoTests
{
    private sealed class Factory : ConfirmacaoEmailFactory
    {
        protected override bool UsarLimitesReais => true;

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            // Sem isto, o limite de 5 cadastros a cada 15 minutos recusa antes do limite do dia.
            builder.UseSetting("LimitesAcesso:CadastrosPorIp", "100000");
        }
    }

    [Fact]
    public async Task VigesimoPrimeiroPedidoDoMesmoIpNoDia_Retorna429_SomandoCadastroEOutroLink()
    {
        await using var factory = new Factory();
        var client = factory.ClienteComIp("203.0.113.90");
        await factory.CadastrarAsync(client, "dia@limite.test", "senha1234");
        for (var i = 0; i < 18; i++)
            (await CadastrarDeNovoAsync(client)).StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await client.PostAsync("/api/auth/enviar-confirmacao", null)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

        var recusado = await CadastrarDeNovoAsync(client);

        recusado.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await recusado.Content.ReadAsStringAsync()).Should().Contain(RecuperacaoSenhaOpcoes.MensagemTenteMaisTarde);
        (await client.PostAsync("/api/auth/enviar-confirmacao", null)).StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await client.PostAsJsonAsync("/api/auth/login", new { Email = "dia@limite.test", Senha = "senha1234" }))
            .StatusCode.Should().Be(HttpStatusCode.OK, "o limite do dia vale só para as rotas que mandam link de confirmação");
        (await CadastrarDeNovoAsync(factory.ClienteComIp("203.0.113.91"))).StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    private static Task<HttpResponseMessage> CadastrarDeNovoAsync(HttpClient client) =>
        client.PostAsJsonAsync("/api/auth/register", new
        {
            Nome = "Fulano",
            DataNascimento = new DateOnly(1990, 1, 1),
            Email = "dia@limite.test",
            Senha = "senha1234",
        });
}
