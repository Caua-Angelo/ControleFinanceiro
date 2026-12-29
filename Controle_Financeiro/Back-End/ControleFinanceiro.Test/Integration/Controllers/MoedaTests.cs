using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Test.Integration.Helpers;
using FluentAssertions;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class MoedaTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public MoedaTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task MoedaAcompanhaAConta_ENaoMudaADasOutras()
    {
        var ana = await EntrarAsync("moeda-ana@teste.com");
        var bia = await EntrarAsync("moeda-bia@teste.com");
        (await LerMoedaAsync(ana)).Should().BeNull();

        (await SalvarAsync(ana, "USD")).Should().Be(HttpStatusCode.NoContent);

        (await LerMoedaAsync(ana)).Should().Be("USD");
        (await LerMoedaAsync(bia)).Should().BeNull();
    }

    [Theory]
    [InlineData("JPY")]
    [InlineData("usd")]
    [InlineData("")]
    [InlineData(null)]
    public async Task MoedaForaDaListaRecebe400_EMantemAMoeda(string? invalida)
    {
        var client = await EntrarAsync($"{Guid.NewGuid():N}@teste.com");
        await SalvarAsync(client, "EUR");

        (await SalvarAsync(client, invalida)).Should().Be(HttpStatusCode.BadRequest);

        (await LerMoedaAsync(client)).Should().Be("EUR");
    }

    [Fact]
    public async Task SalvarOPerfil_MantemAMoeda()
    {
        var client = await EntrarAsync("moeda-perfil@teste.com");
        await SalvarAsync(client, "GBP");

        var resposta = await client.PutAsJsonAsync("/api/usuarios/me", new { Nome = "Outra Ana", DataNascimento = "1996-01-01" });

        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        (await LerMoedaAsync(client)).Should().Be("GBP");
    }

    [Fact]
    public async Task SemLoginRecebe401() =>
        (await SalvarAsync(_factory.CreateClient(), "USD")).Should().Be(HttpStatusCode.Unauthorized);

    private async Task<HttpClient> EntrarAsync(string email)
    {
        var client = _factory.CreateClient();
        await client.PostAsJsonAsync("/api/auth/register",
            new { Nome = "Ana", DataNascimento = "1996-01-01", Email = email, Senha = "senha1234" });
        var token = await AuthHelper.ObterTokenAsync(client, email, "senha1234");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    private static async Task<HttpStatusCode> SalvarAsync(HttpClient client, string? moeda) =>
        (await client.PutAsJsonAsync("/api/usuarios/me/moeda", new { moeda })).StatusCode;

    private static async Task<string?> LerMoedaAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<UsuarioConsultarDTO>("/api/usuarios/me"))!.Moeda;
}
