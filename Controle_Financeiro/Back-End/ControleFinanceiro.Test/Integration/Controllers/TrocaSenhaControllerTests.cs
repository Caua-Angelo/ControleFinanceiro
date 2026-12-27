using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Test.Integration.Helpers;
using ControleFinanceiro.Test.Support;
using FluentAssertions;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class TrocaSenhaControllerTests : IClassFixture<ConfirmacaoEmailFactory>
{
    private const string Antiga = "senha1234", Nova = "senhaNova123";

    private readonly ConfirmacaoEmailFactory _factory;

    public TrocaSenhaControllerTests(ConfirmacaoEmailFactory factory) => _factory = factory;

    private async Task<HttpClient> EntrarAsync(string email, string ip)
    {
        await _factory.NoBancoAsync(async db =>
        {
            var usuario = new Usuario("Conta Teste", new DateOnly(1990, 1, 1), email, BCrypt.Net.BCrypt.HashPassword(Antiga));
            usuario.ConfirmarEmail(DateTime.UtcNow);
            db.Usuario.Add(usuario);
            return await db.SaveChangesAsync();
        });
        var client = _factory.ClienteComIp(ip);
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", await AuthHelper.ObterTokenAsync(client, email, Antiga));
        return client;
    }

    private static Task<HttpResponseMessage> TrocarAsync(HttpClient client, string atual, string nova) =>
        client.PutAsJsonAsync("/api/usuarios/me/senha", new { SenhaAtual = atual, NovaSenha = nova });

    private async Task<HttpStatusCode> LoginAsync(string email, string senha, string ip) =>
        (await _factory.ClienteComIp(ip).PostAsJsonAsync("/api/auth/login", new { Email = email, Senha = senha })).StatusCode;

    [Fact]
    public async Task TrocaCerta_EncerraAsSessoes_ECancelaOLinkDeRecuperacao()
    {
        const string email = "certa@senha.test";
        var client = await EntrarAsync(email, "10.5.0.1");
        var outroAparelho = _factory.ClienteComIp("10.5.0.2");
        outroAparelho.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", await AuthHelper.ObterTokenAsync(outroAparelho, email, Antiga));
        await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = email });
        var link = await _factory.EsperarTokenAsync(email, 0);

        (await TrocarAsync(client, Antiga, Nova)).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await client.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await outroAparelho.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await LoginAsync(email, Antiga, "10.5.0.3")).Should().Be(HttpStatusCode.Unauthorized);
        (await LoginAsync(email, Nova, "10.5.0.3")).Should().Be(HttpStatusCode.OK);
        (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = link, NovaSenha = "outra12345" }))
            .StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Theory]
    [InlineData("errada123", Nova, "Senha incorreta.")]
    [InlineData("", Nova, "Senha incorreta.")]
    [InlineData(Antiga, "curta12", RecuperacaoSenhaOpcoes.MensagemSenhaCurta)]
    public async Task TrocaRecusada_NaoMudaNada_EASessaoContinua(string atual, string nova, string mensagem)
    {
        var email = $"{Guid.NewGuid():N}@senha.test";
        var client = await EntrarAsync(email, "10.5.0.4");

        var resposta = await TrocarAsync(client, atual, nova);

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await resposta.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("mensagem").GetString().Should().Be(mensagem);
        (await client.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await LoginAsync(email, Antiga, "10.5.0.4")).Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task MuitasTentativasDoMesmoIp_Retorna429()
    {
        var client = await EntrarAsync("limite@senha.test", "10.5.0.5");
        for (var i = 0; i < 10; i++)
            (await TrocarAsync(client, "errada123", Nova)).StatusCode.Should().Be(HttpStatusCode.BadRequest);

        (await TrocarAsync(client, Antiga, Nova)).StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
    }
}
