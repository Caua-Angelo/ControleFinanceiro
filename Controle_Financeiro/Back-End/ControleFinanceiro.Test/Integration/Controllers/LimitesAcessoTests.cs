using System.Net;
using System.Net.Http.Json;
using ControleFinanceiro.API.Seguranca;
using FluentAssertions;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class LimitesAcessoTests : IClassFixture<LimitesAcessoTests.Factory>
{
    public class Factory : CustomWebApplicationFactory
    {
        protected override bool UsarLimitesReais => true;
    }

    private readonly Factory _factory;

    public LimitesAcessoTests(Factory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Login_DecimaPrimeiraTentativaDoMesmoIp_Retorna429MesmoComSenhaCerta()
    {
        var client = ClienteComIp("203.0.113.1");
        (await CadastrarAsync(client, "limite_login@teste.com")).StatusCode.Should().Be(HttpStatusCode.Created);

        for (var i = 0; i < 10; i++)
            (await EntrarAsync(client, "limite_login@teste.com", "senhaErrada")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

        await DeveSerRecusadoAsync(await EntrarAsync(client, "limite_login@teste.com", "senha1234"));
        (await EntrarAsync(ClienteComIp("203.0.113.2"), "limite_login@teste.com", "senha1234"))
            .StatusCode.Should().Be(HttpStatusCode.OK, "o limite de um IP não pode travar os outros");
    }

    [Fact]
    public async Task Cadastro_SextoDoMesmoIp_Retorna429()
    {
        var client = ClienteComIp("203.0.113.3");

        for (var i = 0; i < 5; i++)
            (await CadastrarAsync(client, $"limite_cadastro{i}@teste.com")).StatusCode.Should().Be(HttpStatusCode.Created);

        await DeveSerRecusadoAsync(await CadastrarAsync(client, "limite_cadastro5@teste.com"));
        (await CadastrarAsync(ClienteComIp("203.0.113.4"), "limite_cadastro5@teste.com"))
            .StatusCode.Should().Be(HttpStatusCode.Created);
    }

    [Fact]
    public async Task Login_TrocarXForwardedFor_NaoZeraAContagem()
    {
        for (var i = 0; i < 10; i++)
            await EntrarAsync(ClienteComIp("203.0.113.5", $"198.51.100.{i}"), "ninguem@teste.com", "senhaErrada");

        await DeveSerRecusadoAsync(
            await EntrarAsync(ClienteComIp("203.0.113.5", "198.51.100.99"), "ninguem@teste.com", "senhaErrada"));
    }

    [Fact]
    public async Task Login_IpsDiferentesPeloMesmoProxy_TemContagensSeparadas()
    {
        // No Render, o fim do X-Forwarded-For é um IP interno, igual para visitantes diferentes.
        for (var i = 0; i < 12; i++)
        {
            (await EntrarAsync(ClienteComIp($"203.0.113.{20 + i}", "10.0.0.1"), "ninguem@teste.com", "senhaErrada"))
                .StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        }
    }

    [Theory]
    [InlineData("203.0.113.9", "203.0.113.9")]
    [InlineData("::ffff:203.0.113.9", "203.0.113.9")]
    [InlineData("2001:db8:1:2:aaaa::1", "2001:db8:1:2::/64")]
    [InlineData("2001:db8:1:2:bbbb::9", "2001:db8:1:2::/64")]
    [InlineData("2001:db8:1:3::1", "2001:db8:1:3::/64")]
    public void ChaveDoIp_AgrupaIPv6PorBloco(string ip, string chave)
    {
        LimitesAcesso.ChaveDoIp(IPAddress.Parse(ip)).Should().Be(chave);
    }

    private HttpClient ClienteComIp(string ip, string? xForwardedFor = null)
    {
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Add("CF-Connecting-IP", ip);
        if (xForwardedFor is not null)
            client.DefaultRequestHeaders.Add("X-Forwarded-For", xForwardedFor);
        return client;
    }

    private static Task<HttpResponseMessage> EntrarAsync(HttpClient client, string email, string senha) =>
        client.PostAsJsonAsync("/api/auth/login", new { Email = email, Senha = senha });

    private static Task<HttpResponseMessage> CadastrarAsync(HttpClient client, string email) =>
        client.PostAsJsonAsync("/api/auth/register", new
        {
            Nome = "Fulano",
            DataNascimento = new DateOnly(1990, 1, 1),
            Email = email,
            Senha = "senha1234"
        });

    private static async Task DeveSerRecusadoAsync(HttpResponseMessage response)
    {
        response.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        var body = await response.Content.ReadFromJsonAsync<Dictionary<string, string>>();
        body!["mensagem"].Should().Be("Muitas tentativas. Tente de novo em alguns minutos.");
    }
}
