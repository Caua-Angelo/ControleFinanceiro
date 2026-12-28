using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Test.Integration.Helpers;
using FluentAssertions;
using Microsoft.Extensions.DependencyInjection;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class LembreteControllerTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public LembreteControllerTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task ContaNova_ComecaLigado_EOPerfilDesligaSoADela()
    {
        var ana = await EntrarAsync("lembrete-ana@teste.com");
        var bia = await EntrarAsync("lembrete-bia@teste.com");
        (await LerAsync(ana)).Should().BeTrue();

        (await SalvarAsync(ana, new { ligado = false })).Should().Be(HttpStatusCode.NoContent);

        (await LerAsync(ana)).Should().BeFalse();
        (await LerAsync(bia)).Should().BeTrue();

        await SalvarAsync(ana, new { ligado = true });
        (await LerAsync(ana)).Should().BeTrue();
    }

    [Fact]
    public async Task PedidoSemOValor_Recebe400_EMantemAOpcao()
    {
        var client = await EntrarAsync("lembrete-vazio@teste.com");

        (await SalvarAsync(client, new { })).Should().Be(HttpStatusCode.BadRequest);

        (await LerAsync(client)).Should().BeTrue();
    }

    [Fact]
    public async Task SemLogin_NaoMudaPeloPerfil() =>
        (await SalvarAsync(_factory.CreateClient(), new { ligado = false })).Should().Be(HttpStatusCode.Unauthorized);

    [Fact]
    public async Task LinkDoEmail_DesligaSemLogin()
    {
        var ana = await EntrarAsync("lembrete-link@teste.com");
        var id = (await ana.GetFromJsonAsync<UsuarioConsultarDTO>("/api/usuarios/me"))!.Id;

        var resposta = await _factory.CreateClient().PostAsJsonAsync("/api/lembretes/desligar", new { codigo = Codigo(id) });

        resposta.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await LerAsync(ana)).Should().BeFalse();
    }

    [Theory]
    [InlineData("")]
    [InlineData("12.alterado")]
    [InlineData("nada")]
    public async Task LinkAlterado_DizQueNaoVale_ENaoMudaNada(string codigo)
    {
        var ana = await EntrarAsync($"lembrete-alterado-{codigo.Length}@teste.com");
        var id = (await ana.GetFromJsonAsync<UsuarioConsultarDTO>("/api/usuarios/me"))!.Id;
        var alterado = codigo == "12.alterado" ? $"{id}.{Codigo(id).Split('.')[1][..^2]}xx" : codigo;

        var resposta = await _factory.CreateClient().PostAsJsonAsync("/api/lembretes/desligar", new { codigo = alterado });

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        var corpo = System.Text.Json.Nodes.JsonNode.Parse(await resposta.Content.ReadAsStringAsync())!.ToJsonString(
            new System.Text.Json.JsonSerializerOptions { Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping });
        corpo.Should().Contain("Este link não vale");
        (await LerAsync(ana)).Should().BeTrue();
    }

    [Fact]
    public async Task CodigoDoLink_NaoServeComoLogin()
    {
        var ana = await EntrarAsync("lembrete-login@teste.com");
        var id = (await ana.GetFromJsonAsync<UsuarioConsultarDTO>("/api/usuarios/me"))!.Id;
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", Codigo(id));

        (await client.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    private string Codigo(int usuarioId) =>
        CodigoDesligarLembrete.Gerar(usuarioId, _factory.Services.GetRequiredService<LembreteVencimentoOpcoes>().ChaveDoLink);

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
        (await client.PutAsJsonAsync("/api/usuarios/me/lembrete-vencimento", corpo)).StatusCode;

    private static async Task<bool> LerAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<UsuarioConsultarDTO>("/api/usuarios/me"))!.LembreteVencimento;
}
