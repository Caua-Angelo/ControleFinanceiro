using System.Net;
using System.Text;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Infra.Data.Services;
using FluentAssertions;

namespace ControleFinanceiro.Test.Unit.Services;

public class BrapiClienteTests
{
    private sealed class RespostaPronta(HttpStatusCode status, string corpo, string tipo) : HttpMessageHandler
    {
        public List<HttpRequestMessage> Pedidos { get; } = [];

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Pedidos.Add(request);
            return Task.FromResult(new HttpResponseMessage(status) { Content = new StringContent(corpo, Encoding.UTF8, tipo) });
        }
    }

    private static (BrapiCliente Cliente, RespostaPronta Http) Criar(string corpo, HttpStatusCode status = HttpStatusCode.OK, string tipo = "application/json", string? chave = null)
    {
        var http = new RespostaPronta(status, corpo, tipo);
        return (new BrapiCliente(new HttpClient(http), chave), http);
    }

    private const string Lista = """
        {"stocks":[
          {"stock":"PETR4","close":41.8,"logo":"https://icons.brapi.dev/icons/PETR4.svg"},
          {"stock":"MXRF11","close":8.85,"logo":"https://icons.brapi.dev/icons/BRAPI.svg"},
          {"stock":"SEMPRECO3","close":null,"logo":null},
          {"stock":"ZERO3","close":0},
          {"stock":"../x","close":5},
          {"close":5}
        ]}
        """;

    [Fact]
    public async Task Buscar_LeOsPrecosEPulaOQueNaoServe()
    {
        var (cliente, http) = Criar(Lista);

        (await cliente.BuscarAsync(TestContext.Current.CancellationToken)).Should().BeEquivalentTo([
            new AtivoCotado("PETR4", 41.8m, true),
            new AtivoCotado("MXRF11", 8.85m, false),
        ]);
        var pedido = http.Pedidos.Should().ContainSingle().Subject;
        pedido.RequestUri.Should().Be(BrapiCliente.EnderecoDosPrecos);
        pedido.Headers.Authorization.Should().BeNull();
    }

    [Fact]
    public async Task Buscar_ComChave_MandaNoCabecalhoENaoNoEndereco()
    {
        var (cliente, http) = Criar(Lista, chave: "chave-de-teste");

        await cliente.BuscarAsync(TestContext.Current.CancellationToken);

        http.Pedidos[0].Headers.Authorization!.ToString().Should().Be("Bearer chave-de-teste");
        http.Pedidos[0].RequestUri!.ToString().Should().NotContain("chave");
    }

    [Theory]
    [InlineData("""{"stocks":[]}""", HttpStatusCode.OK)]
    [InlineData("""{"error":true}""", HttpStatusCode.OK)]
    [InlineData("<html>", HttpStatusCode.OK)]
    [InlineData("{}", HttpStatusCode.Unauthorized)]
    [InlineData("{}", HttpStatusCode.TooManyRequests)]
    public async Task Buscar_RespostaInvalida_Falha(string corpo, HttpStatusCode status)
    {
        var (cliente, _) = Criar(corpo, status);

        await cliente.Invoking(c => c.BuscarAsync(CancellationToken.None)).Should().ThrowAsync<Exception>();
    }

    [Fact]
    public async Task Logo_SoAceitaSvgDeCodigoValido()
    {
        var cancelar = TestContext.Current.CancellationToken;
        var (comLogo, http) = Criar("<svg/>", tipo: "image/svg+xml");
        Encoding.UTF8.GetString((await comLogo.BuscarLogoAsync("PETR4", cancelar))!).Should().Be("<svg/>");
        http.Pedidos[0].RequestUri.Should().Be("https://icons.brapi.dev/icons/PETR4.svg");

        (await comLogo.BuscarLogoAsync("../segredo", cancelar)).Should().BeNull();
        http.Pedidos.Should().ContainSingle();

        (await Criar("<html>", tipo: "text/html").Cliente.BuscarLogoAsync("PETR4", cancelar)).Should().BeNull();
        (await Criar("", HttpStatusCode.NotFound).Cliente.BuscarLogoAsync("PETR4", cancelar)).Should().BeNull();
    }
}
