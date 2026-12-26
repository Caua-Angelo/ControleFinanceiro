using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Test.Integration.Helpers;
using FluentAssertions;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class TemaTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public TemaTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task TemaAcompanhaAConta_ENaoMudaODasOutras()
    {
        var ana = await EntrarAsync("tema-ana@teste.com");
        var bia = await EntrarAsync("tema-bia@teste.com");
        (await LerTemaAsync(ana)).Should().BeNull();

        (await SalvarAsync(ana, "escuro")).Should().Be(HttpStatusCode.NoContent);

        (await LerTemaAsync(ana)).Should().Be("escuro");
        (await LerTemaAsync(bia)).Should().BeNull();
    }

    [Theory]
    [InlineData("roxo")]
    [InlineData("")]
    [InlineData(null)]
    public async Task ValorDesconhecidoRecebe400_EMantemOTema(string? invalido)
    {
        var client = await EntrarAsync($"{Guid.NewGuid():N}@teste.com");
        await SalvarAsync(client, "claro");

        (await SalvarAsync(client, invalido)).Should().Be(HttpStatusCode.BadRequest);

        (await LerTemaAsync(client)).Should().Be("claro");
    }

    [Fact]
    public async Task SalvarOPerfil_MantemOTema()
    {
        var client = await EntrarAsync("tema-perfil@teste.com");
        await SalvarAsync(client, "escuro");

        var resposta = await client.PutAsJsonAsync("/api/usuarios/me", new { Nome = "Outra Ana", DataNascimento = "1996-01-01" });

        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        (await LerTemaAsync(client)).Should().Be("escuro");
    }

    [Fact]
    public async Task SemLoginRecebe401() =>
        (await SalvarAsync(_factory.CreateClient(), "escuro")).Should().Be(HttpStatusCode.Unauthorized);

    private async Task<HttpClient> EntrarAsync(string email)
    {
        var client = _factory.CreateClient();
        await client.PostAsJsonAsync("/api/auth/register",
            new { Nome = "Ana", DataNascimento = "1996-01-01", Email = email, Senha = "senha1234" });
        var token = await AuthHelper.ObterTokenAsync(client, email, "senha1234");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    private static async Task<HttpStatusCode> SalvarAsync(HttpClient client, string? tema) =>
        (await client.PutAsJsonAsync("/api/usuarios/me/tema", new { tema })).StatusCode;

    private static async Task<string?> LerTemaAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<UsuarioConsultarDTO>("/api/usuarios/me"))!.Tema;
}
