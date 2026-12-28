using System.Net;
using System.Text;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class ProtecoesHttpTests : IClassFixture<CustomWebApplicationFactory>, IClassFixture<ProtecoesHttpTests.FactoryProducao>
{
    public class FactoryProducao : CustomWebApplicationFactory
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            builder.UseEnvironment("Production");
            // Fora do ambiente de teste, a chave não vem do appsettings.Testing.json a tempo.
            builder.UseSetting("Jwt:Key", "chave-so-para-este-teste-com-mais-de-32-caracteres");
        }
    }

    private const string Site = "https://octapod.com.br";
    private const string SiteAntigo = "https://controle-financeiro-theta-sooty.vercel.app";

    private readonly CustomWebApplicationFactory _factory;
    private readonly FactoryProducao _producao;

    public ProtecoesHttpTests(CustomWebApplicationFactory factory, FactoryProducao producao)
    {
        _factory = factory;
        _producao = producao;
    }

    [Theory]
    [InlineData("/api/transacoes", HttpStatusCode.Unauthorized)]
    [InlineData("/nao-existe", HttpStatusCode.NotFound)]
    public async Task Resposta_TemOsCabecalhosDeProtecao(string rota, HttpStatusCode status)
    {
        var resposta = await _producao.CreateClient().GetAsync(rota);

        resposta.StatusCode.Should().Be(status);
        DeveTerProtecoes(resposta);
    }

    [Fact]
    public async Task RespostaDeErro_TambemTemOsCabecalhosEOCors()
    {
        var resposta = await EntrarAsync(_producao, """{"email":"ninguem@teste.com","senha":"errada"}""");

        resposta.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await resposta.Content.ReadAsStringAsync()).Should().Contain("E-mail ou senha incorretos.");
        DeveTerProtecoes(resposta);
        resposta.Headers.GetValues("Access-Control-Allow-Origin").Should().Equal(Site);
    }

    [Theory]
    [InlineData(true, Site, true)]
    [InlineData(true, SiteAntigo, true)]
    [InlineData(true, "http://octapod.com.br", false)]
    [InlineData(true, "https://octapod.com.br.outro-site.com", false)]
    [InlineData(true, "http://localhost:5173", false)]
    [InlineData(true, "https://outro-site.com", false)]
    [InlineData(false, "http://localhost:5173", true)]
    [InlineData(false, "https://outro-site.com", false)]
    public async Task Cors_SoLiberaOsSitesDoAmbiente(bool producao, string origem, bool liberado)
    {
        var pedido = new HttpRequestMessage(HttpMethod.Options, "/api/transacoes");
        pedido.Headers.Add("Origin", origem);
        pedido.Headers.Add("Access-Control-Request-Method", "GET");

        var resposta = await (producao ? _producao : _factory).CreateClient().SendAsync(pedido);

        resposta.Headers.Contains("Access-Control-Allow-Origin").Should().Be(liberado);
    }

    [Fact]
    public async Task Cors_ONavegadorGuardaAPermissaoPor2Horas()
    {
        var pedido = new HttpRequestMessage(HttpMethod.Options, "/api/transacoes");
        pedido.Headers.Add("Origin", Site);
        pedido.Headers.Add("Access-Control-Request-Method", "GET");
        pedido.Headers.Add("Access-Control-Request-Headers", "authorization");

        var resposta = await _producao.CreateClient().SendAsync(pedido);

        Valor(resposta, "Access-Control-Max-Age").Should().Be("7200");
    }

    [Theory]
    [InlineData("""{"email":123,"senha":"x"}""")]
    [InlineData("""{"email":""")]
    public async Task JsonInvalido_NaoMostraNomesInternos(string json)
    {
        var resposta = await EntrarAsync(_producao, json);
        var corpo = await resposta.Content.ReadAsStringAsync();

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        corpo.Should().NotContain("System.").And.NotContain("ControleFinanceiro").And.NotContain("BytePositionInLine");
    }

    private static Task<HttpResponseMessage> EntrarAsync(CustomWebApplicationFactory factory, string json)
    {
        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("Origin", Site);
        return client.PostAsync("/api/auth/login", new StringContent(json, Encoding.UTF8, "application/json"));
    }

    private static void DeveTerProtecoes(HttpResponseMessage resposta)
    {
        Valor(resposta, "Content-Security-Policy").Should().Contain("default-src 'none'").And.Contain("frame-ancestors 'none'");
        Valor(resposta, "X-Content-Type-Options").Should().Be("nosniff");
        Valor(resposta, "Referrer-Policy").Should().Be("no-referrer");
        Valor(resposta, "Cache-Control").Should().Be("no-store");
        Valor(resposta, "Strict-Transport-Security").Should().Contain("max-age=31536000");
    }

    private static string Valor(HttpResponseMessage resposta, string nome) =>
        string.Join(",", resposta.Headers.GetValues(nome));
}
