using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Test.Integration.Helpers;
using FluentAssertions;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class ProximaFaturaTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public ProximaFaturaTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task OpcaoAcompanhaAConta_ENaoMudaADasOutras()
    {
        var ana = await EntrarAsync("proxima-ana@teste.com");
        var bia = await EntrarAsync("proxima-bia@teste.com");
        (await LerAsync(ana)).Should().BeFalse();

        (await SalvarAsync(ana, new { mostrar = true })).Should().Be(HttpStatusCode.NoContent);

        (await LerAsync(ana)).Should().BeTrue();
        (await LerAsync(bia)).Should().BeFalse();

        await SalvarAsync(ana, new { mostrar = false });
        (await LerAsync(ana)).Should().BeFalse();
    }

    [Fact]
    public async Task PedidoSemOValorRecebe400_EMantemAOpcao()
    {
        var client = await EntrarAsync("proxima-vazia@teste.com");
        await SalvarAsync(client, new { mostrar = true });

        (await SalvarAsync(client, new { })).Should().Be(HttpStatusCode.BadRequest);

        (await LerAsync(client)).Should().BeTrue();
    }

    [Fact]
    public async Task SalvarOPerfil_MantemAOpcao()
    {
        var client = await EntrarAsync("proxima-perfil@teste.com");
        await SalvarAsync(client, new { mostrar = true });

        var resposta = await client.PutAsJsonAsync("/api/usuarios/me", new { Nome = "Outra Ana", DataNascimento = "1996-01-01" });

        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        (await LerAsync(client)).Should().BeTrue();
    }

    [Fact]
    public async Task SemLoginRecebe401() =>
        (await SalvarAsync(_factory.CreateClient(), new { mostrar = true })).Should().Be(HttpStatusCode.Unauthorized);

    private async Task<HttpClient> EntrarAsync(string email)
    {
        var client = _factory.CreateClient();
        await client.PostAsJsonAsync("/api/auth/register",
            new { Nome = "Ana", DataNascimento = "1996-01-01", Email = email, Senha = "senha1234" });
        var token = await AuthHelper.ObterTokenAsync(client, email, "senha1234");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    private static async Task<HttpStatusCode> SalvarAsync(HttpClient client, object corpo) =>
        (await client.PutAsJsonAsync("/api/usuarios/me/proxima-fatura", corpo)).StatusCode;

    private static async Task<bool> LerAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<UsuarioConsultarDTO>("/api/usuarios/me"))!.MostrarProximaFatura;
}
