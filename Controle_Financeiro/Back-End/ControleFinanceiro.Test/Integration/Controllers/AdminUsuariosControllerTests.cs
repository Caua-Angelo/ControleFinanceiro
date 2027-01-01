using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Test.Integration.Helpers;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Test.Integration.Controllers;

/// <summary>A confirmação de e-mail fica ligada, como em produção. Cada teste tem a sua API e o seu banco.</summary>
public sealed class AdminUsuariosControllerTests : IDisposable
{
    private const string Dono = "dono@admin.test";
    private const string Ana = "ana@admin.test";
    private const string Senha = "senha1234";

    private sealed class ApiComDono(string? email) : ConfirmacaoEmailFactory
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            if (email is not null)
                builder.UseSetting("Admin:Email", email);
        }
    }

    private ApiComDono _api = new($" {Dono.ToUpperInvariant()} ");

    public void Dispose() => _api.Dispose();

    private async Task<int> CriarAsync(string email, bool confirmado = true, DateTime? criadoEm = null, bool google = false) =>
        await _api.NoBancoAsync(async db =>
        {
            var usuario = google
                ? Usuario.PeloGoogle("Conta Google", email, "codigo-do-google")
                : new Usuario("Conta Teste", new DateOnly(1990, 1, 1), email, BCrypt.Net.BCrypt.HashPassword(Senha));
            if (confirmado)
                usuario.ConfirmarEmail(DateTime.UtcNow);
            if (criadoEm is not null)
                usuario.RegistrarCriacao(criadoEm.Value);
            db.Usuario.Add(usuario);
            await db.SaveChangesAsync();
            return usuario.Id;
        });

    private async Task<HttpClient> EntrarAsync(string email)
    {
        var client = _api.CreateClient();
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", await AuthHelper.ObterTokenAsync(client, email, Senha));
        return client;
    }

    private async Task<HttpClient> EntrarComoDonoAsync()
    {
        await CriarAsync(Dono);
        return await EntrarAsync(Dono);
    }

    private static async Task<string?> MensagemAsync(HttpResponseMessage resposta) =>
        (await resposta.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("mensagem").GetString();

    [Fact]
    public async Task SemLogin_Retorna401()
    {
        var id = await CriarAsync(Ana, confirmado: false);
        var client = _api.CreateClient();

        (await client.GetAsync("/api/admin/usuarios")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await client.PostAsync($"/api/admin/usuarios/{id}/confirmacao", null)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await client.PostAsync($"/api/admin/usuarios/{id}/senha", null)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        _api.Email.Enviados.Should().BeEmpty();
    }

    [Theory]
    [InlineData(Dono)]
    [InlineData(null)]
    [InlineData("  ")]
    public async Task OutraConta_OuSemDonoConfigurado_Retorna404_ENadaSai(string? configurado)
    {
        _api.Dispose();
        _api = new ApiComDono(configurado);
        await CriarAsync("bia@admin.test");
        var id = await CriarAsync(Ana, confirmado: false);
        var client = await EntrarAsync("bia@admin.test");

        var lista = await client.GetAsync("/api/admin/usuarios");

        lista.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await lista.Content.ReadAsStringAsync()).Should().NotContain(Ana);
        (await client.PostAsync($"/api/admin/usuarios/{id}/confirmacao", null)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await client.PostAsync($"/api/admin/usuarios/{id}/senha", null)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        _api.Email.Enviados.Should().BeEmpty();
    }

    [Fact]
    public async Task Lista_DonoPrimeiro_DepoisDaMaisNovaParaAMaisAntiga_ComAsSemDataNoFim()
    {
        await CriarAsync("sem-data@admin.test");
        await CriarAsync("velha@admin.test", criadoEm: new DateTime(2026, 12, 24, 0, 0, 0, DateTimeKind.Utc));
        await CriarAsync("nova@admin.test", confirmado: false, criadoEm: new DateTime(2027, 1, 1, 0, 0, 0, DateTimeKind.Utc));
        var client = await EntrarComoDonoAsync();

        var resposta = await client.GetAsync("/api/admin/usuarios");

        resposta.Headers.CacheControl!.NoStore.Should().BeTrue();
        var contas = (await resposta.Content.ReadFromJsonAsync<JsonElement>()).EnumerateArray().ToList();
        contas.Select(c => c.GetProperty("email").GetString())
            .Should().Equal(Dono, "nova@admin.test", "velha@admin.test", "sem-data@admin.test");
        contas.Select(c => c.GetProperty("dono").GetBoolean()).Should().Equal(true, false, false, false);
        contas.Select(c => c.GetProperty("emailConfirmado").GetBoolean()).Should().Equal(true, false, true, true);
        contas[3].GetProperty("criadoEm").ValueKind.Should().Be(JsonValueKind.Null);
    }

    [Fact]
    public async Task Lista_LevaSoOsCamposDaTela_EAQuantidadeDeLancamentos()
    {
        var id = await CriarAsync(Ana, google: true);
        await _api.NoBancoAsync(async db =>
        {
            var ana = await db.Usuario.SingleAsync(u => u.Id == id);
            var categoria = new Categoria("Mercado", FinalidadeCategoria.Despesa);
            for (var dia = 1; dia <= 2; dia++)
                db.Add(new Transacao("Compra secreta", 98.76m, TipoTransacao.Despesa, categoria, ana, new DateOnly(2026, 12, dia)));
            return await db.SaveChangesAsync();
        });
        var client = await EntrarComoDonoAsync();

        var texto = await client.GetStringAsync("/api/admin/usuarios");

        texto.Should().NotContain("secreta").And.NotContain("98.76").And.NotContain("codigo-do-google").And.NotContain("$2");
        var conta = JsonDocument.Parse(texto).RootElement.EnumerateArray().Single(c => c.GetProperty("id").GetInt32() == id);
        conta.EnumerateObject().Select(p => p.Name).Should().BeEquivalentTo(
            "id", "nome", "email", "criadoEm", "emailConfirmado", "temSenha", "entraComGoogle", "lancamentos", "dono");
        conta.GetProperty("lancamentos").GetInt32().Should().Be(2);
        conta.GetProperty("temSenha").GetBoolean().Should().BeFalse();
        conta.GetProperty("entraComGoogle").GetBoolean().Should().BeTrue();
    }

    [Fact]
    public async Task ReenviarConfirmacao_OLinkVaiParaAConta_EConfirma()
    {
        var id = await CriarAsync(Ana, confirmado: false);
        var client = await EntrarComoDonoAsync();

        var resposta = await client.PostAsync($"/api/admin/usuarios/{id}/confirmacao", null);

        resposta.StatusCode.Should().Be(HttpStatusCode.NoContent);
        _api.Email.Enviados.Should().ContainSingle().Which.Destinatario.Should().Be(Ana);
        var token = await _api.EsperarTokenAsync(Ana, 0);
        (await client.PostAsJsonAsync("/api/auth/confirmar-email", new { Token = token })).StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await _api.UsuarioAsync(Ana)).EmailConfirmadoEm.Should().NotBeNull();
    }

    [Fact]
    public async Task ReenviarConfirmacao_ContaJaConfirmada_NaoEnvia()
    {
        var id = await CriarAsync(Ana);
        var client = await EntrarComoDonoAsync();

        (await client.PostAsync($"/api/admin/usuarios/{id}/confirmacao", null)).StatusCode.Should().Be(HttpStatusCode.Conflict);

        _api.Email.Enviados.Should().BeEmpty();
    }

    [Fact]
    public async Task EnviarSenha_ASenhaAtualValeAteAPessoaUsarOLink()
    {
        var id = await CriarAsync(Ana);
        var client = await EntrarComoDonoAsync();

        var resposta = await client.PostAsync($"/api/admin/usuarios/{id}/senha", null);

        resposta.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await resposta.Content.ReadAsStringAsync()).Should().BeEmpty();
        _api.Email.Enviados.Should().ContainSingle().Which.Link.Should().Contain("/redefinir-senha#token=");
        await EntrarAsync(Ana);

        var token = await _api.EsperarTokenAsync(Ana, 0);
        (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = token, NovaSenha = "escolhida123" }))
            .StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await client.PostAsJsonAsync("/api/auth/login", new { Email = Ana, Senha })).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await client.PostAsJsonAsync("/api/auth/login", new { Email = Ana, Senha = "escolhida123" })).StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Theory]
    [InlineData("confirmacao")]
    [InlineData("senha")]
    public async Task DepoisDeTresLinksNaHora_Retorna429_ENenhumEmailSai(string tipo)
    {
        var id = await CriarAsync(Ana, confirmado: false);
        var client = await EntrarComoDonoAsync();
        for (var i = 0; i < 3; i++)
            (await client.PostAsync($"/api/admin/usuarios/{id}/{tipo}", null)).StatusCode.Should().Be(HttpStatusCode.NoContent);

        var quarto = await client.PostAsync($"/api/admin/usuarios/{id}/{tipo}", null);

        quarto.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await MensagemAsync(quarto)).Should().Be("Esta conta já recebeu vários links. Tente de novo em uma hora.");
        _api.Email.Enviados.Should().HaveCount(3);
    }

    [Theory]
    [InlineData("confirmacao")]
    [InlineData("senha")]
    public async Task ProvedorForaDoAr_DizQueNaoEnviou(string tipo)
    {
        var id = await CriarAsync(Ana, confirmado: false);
        var client = await EntrarComoDonoAsync();
        _api.Email.Falhar = true;

        var resposta = await client.PostAsync($"/api/admin/usuarios/{id}/{tipo}", null);

        resposta.StatusCode.Should().Be(HttpStatusCode.BadGateway);
        (await MensagemAsync(resposta)).Should().Be("O link não foi enviado. Tente de novo mais tarde.");
    }

    [Theory]
    [InlineData("confirmacao")]
    [InlineData("senha")]
    public async Task ContaQueNaoExisteMais_Retorna404(string tipo)
    {
        var client = await EntrarComoDonoAsync();

        var resposta = await client.PostAsync($"/api/admin/usuarios/99999/{tipo}", null);

        resposta.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await MensagemAsync(resposta)).Should().Be("Esta conta não existe mais.");
    }
}
