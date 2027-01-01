using System.Net;
using System.Text;
using ControleFinanceiro.Domain.Interfaces;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class CotacaoControllerTests : IClassFixture<CotacaoControllerTests.FactoryComPrecos>
{
    private const string Rota = "/api/cotacoes";

    public class FactoryComPrecos : CustomWebApplicationFactory
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            builder.ConfigureTestServices(services => services.AddSingleton<IFonteDeCotacoes, FonteFalsa>());
        }
    }

    private sealed class FonteFalsa : IFonteDeCotacoes
    {
        public Task<IReadOnlyCollection<AtivoCotado>> BuscarAsync(CancellationToken cancellationToken) =>
            Task.FromResult<IReadOnlyCollection<AtivoCotado>>([new("PETR4", 41.8m, true), new("MXRF11", 8.85m, false)]);

        public Task<byte[]?> BuscarLogoAsync(string codigo, CancellationToken cancellationToken) =>
            Task.FromResult<byte[]?>(Encoding.UTF8.GetBytes("<svg/>"));
    }

    private readonly FactoryComPrecos _factory;

    public CotacaoControllerTests(FactoryComPrecos factory) => _factory = factory;

    [Fact]
    public async Task Listar_SemLogin_Retorna401() =>
        (await _factory.CreateClient().GetAsync(Rota, TestContext.Current.CancellationToken)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

    [Fact]
    public async Task Listar_DevolveOsPrecosPeloCodigo()
    {
        var client = (await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.231")).Client;

        var resposta = await client.GetAsync(Rota, TestContext.Current.CancellationToken);

        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        (await resposta.Content.ReadAsStringAsync(TestContext.Current.CancellationToken))
            .Should().Contain("\"precos\":{\"PETR4\":41.8,\"MXRF11\":8.85}")
            .And.Contain("\"semLogo\":[\"MXRF11\"]")
            .And.Contain("\"buscadosEm\":\"20");
        resposta.Headers.CacheControl!.ToString().Should().Contain("private").And.Contain("max-age=600");
    }

    [Fact]
    public async Task Logo_AbreSemLoginESemDeixarScriptRodar()
    {
        var resposta = await _factory.CreateClient().GetAsync($"{Rota}/logos/PETR4", TestContext.Current.CancellationToken);

        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        resposta.Content.Headers.ContentType!.MediaType.Should().Be("image/svg+xml");
        var politica = resposta.Headers.GetValues("Content-Security-Policy").Should().ContainSingle().Subject;
        politica.Should().Contain("default-src 'none'").And.Contain("sandbox").And.NotContain("script-src");
        resposta.Headers.GetValues("X-Content-Type-Options").Should().Equal("nosniff");
    }

    [Theory]
    [InlineData("MXRF11")]
    [InlineData("NADA3")]
    public async Task Logo_QueNaoExiste_Retorna404(string codigo) =>
        (await _factory.CreateClient().GetAsync($"{Rota}/logos/{codigo}", TestContext.Current.CancellationToken)).StatusCode.Should().Be(HttpStatusCode.NotFound);
}
