using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Repositories;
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

    private static readonly string[] Acoes = ["desconectar", "bloquear", "desbloquear", "excluir"];

    private static Task<HttpResponseMessage> AgirAsync(HttpClient client, int id, string acao, string email = Ana, string senha = Senha) => acao switch
    {
        "desconectar" => client.PostAsync($"/api/admin/usuarios/{id}/desconectar", null),
        "bloquear" => client.PutAsync($"/api/admin/usuarios/{id}/bloqueio", null),
        "desbloquear" => client.DeleteAsync($"/api/admin/usuarios/{id}/bloqueio"),
        _ => client.SendAsync(new HttpRequestMessage(HttpMethod.Delete, $"/api/admin/usuarios/{id}") { Content = JsonContent.Create(new { email, senha }) }),
    };

    private static Task<HttpResponseMessage> LoginAsync(HttpClient client, string senha = Senha) =>
        client.PostAsJsonAsync("/api/auth/login", new { Email = Ana, Senha = senha });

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
        foreach (var acao in Acoes)
            (await AgirAsync(client, id, acao)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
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
        foreach (var acao in Acoes)
            (await AgirAsync(client, id, acao)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        var ana = await _api.UsuarioAsync(Ana);
        ana.VersaoSessao.Should().Be(0);
        ana.BloqueadoEm.Should().BeNull();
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
            "id", "nome", "email", "criadoEm", "emailConfirmado", "temSenha", "entraComGoogle", "lancamentos", "dono", "bloqueada", "ultimoAcesso");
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

    [Fact]
    public async Task Desconectar_EncerraOsLogins_EAPessoaEntraDeNovo()
    {
        var id = await CriarAsync(Ana);
        var daAna = await EntrarAsync(Ana);
        var client = await EntrarComoDonoAsync();

        (await AgirAsync(client, id, "desconectar")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await daAna.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await (await EntrarAsync(Ana)).GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Bloquear_TiraDeTodosOsAparelhos_EImpedeEntrar_AteDesbloquear()
    {
        var id = await CriarAsync(Ana);
        var daAna = await EntrarAsync(Ana);
        var client = await EntrarComoDonoAsync();

        (await AgirAsync(client, id, "bloquear")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await daAna.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        var certa = await LoginAsync(client);
        certa.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await MensagemAsync(certa)).Should().Be("Esta conta está bloqueada. Fale com a gente pela página de contato.");
        var errada = await LoginAsync(client, "outra1234");
        errada.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await MensagemAsync(errada)).Should().Be("E-mail ou senha incorretos.");
        (await ContaNaListaAsync(client, id)).GetProperty("bloqueada").GetBoolean().Should().BeTrue();

        (await AgirAsync(client, id, "desbloquear")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await LoginAsync(client)).StatusCode.Should().Be(HttpStatusCode.OK);
        (await daAna.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await ContaNaListaAsync(client, id)).GetProperty("bloqueada").GetBoolean().Should().BeFalse();
    }

    [Fact]
    public async Task LoginFeitoNoInstanteDoBloqueio_NaoVale()
    {
        await CriarAsync(Ana);
        var daAna = await EntrarAsync(Ana);
        // A versão da sessão continua a mesma: quem recusa é o próprio bloqueio.
        await _api.NoBancoAsync(async db =>
        {
            var ana = await db.Usuario.SingleAsync(u => u.Email == Ana);
            db.Entry(ana).Property(u => u.BloqueadoEm).CurrentValue = DateTime.UtcNow;
            return await db.SaveChangesAsync();
        });

        (await daAna.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task ContaBloqueada_TrocarASenhaPeloLink_NaoDesbloqueia()
    {
        var id = await CriarAsync(Ana);
        var client = await EntrarComoDonoAsync();
        await AgirAsync(client, id, "bloquear");
        await client.PostAsync($"/api/admin/usuarios/{id}/senha", null);
        var token = await _api.EsperarTokenAsync(Ana, 0);

        (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = token, NovaSenha = "escolhida123" }))
            .StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await LoginAsync(client, "escolhida123")).StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task ContaBloqueadaSemConfirmar_NaoEApagadaPelaLimpeza()
    {
        var antiga = DateTime.UtcNow.AddDays(-30);
        var id = await CriarAsync(Ana, confirmado: false, criadoEm: antiga);
        await CriarAsync("bia@admin.test", confirmado: false, criadoEm: antiga);
        await AgirAsync(await EntrarComoDonoAsync(), id, "bloquear");

        var apagadas = await _api.NoBancoAsync(db => new TokenConfirmacaoEmailRepository(db).ApagarContasAbandonadasAsync(DateTime.UtcNow.AddDays(-7)));

        apagadas.Should().Be(1);
        (await _api.UsuarioAsync(Ana)).BloqueadoEm.Should().NotBeNull();
    }

    [Fact]
    public async Task Excluir_ComOEmailEASenhaCertos_ApagaAContaDaLista()
    {
        var id = await CriarAsync(Ana);
        var daAna = await EntrarAsync(Ana);
        var client = await EntrarComoDonoAsync();

        (await AgirAsync(client, id, "excluir", email: $" {Ana.ToUpperInvariant()} ")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await client.GetStringAsync("/api/admin/usuarios")).Should().NotContain(Ana).And.Contain(Dono);
        (await daAna.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Theory]
    [InlineData("outra@admin.test", Senha, "O e-mail digitado não é o desta conta.")]
    [InlineData("", Senha, "O e-mail digitado não é o desta conta.")]
    [InlineData(Ana, "outra1234", "Senha incorreta.")]
    [InlineData(Ana, "", "Senha incorreta.")]
    public async Task Excluir_ComOEmailOuASenhaErrados_NaoApagaNada(string email, string senha, string mensagem)
    {
        var id = await CriarAsync(Ana);
        var client = await EntrarComoDonoAsync();

        var resposta = await AgirAsync(client, id, "excluir", email, senha);

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await MensagemAsync(resposta)).Should().Be(mensagem);
        (await _api.UsuarioAsync(Ana)).Id.Should().Be(id);
    }

    [Fact]
    public async Task Excluir_ASenhaDaPessoaNaoServe_SoADoDono()
    {
        var id = await CriarAsync(Ana);
        var client = await EntrarComoDonoAsync();
        await _api.NoBancoAsync(async db =>
        {
            (await db.Usuario.SingleAsync(u => u.Id == id)).AlterarSenha(BCrypt.Net.BCrypt.HashPassword("daAna1234"));
            return await db.SaveChangesAsync();
        });

        (await AgirAsync(client, id, "excluir", senha: "daAna1234")).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await AgirAsync(client, id, "excluir")).StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task ContaDoDono_NaoMudaPorAqui()
    {
        var client = await EntrarComoDonoAsync();
        var antes = await _api.UsuarioAsync(Dono);

        foreach (var acao in Acoes)
            (await AgirAsync(client, antes.Id, acao, email: Dono)).StatusCode.Should().Be(HttpStatusCode.Conflict);

        var depois = await _api.UsuarioAsync(Dono);
        depois.VersaoSessao.Should().Be(antes.VersaoSessao);
        depois.BloqueadoEm.Should().BeNull();
    }

    [Fact]
    public async Task Acoes_EmContaQueNaoExisteMais_Retornam404()
    {
        var client = await EntrarComoDonoAsync();

        foreach (var acao in Acoes)
        {
            var resposta = await AgirAsync(client, 99999, acao);
            resposta.StatusCode.Should().Be(HttpStatusCode.NotFound);
            (await MensagemAsync(resposta)).Should().Be("Esta conta não existe mais.");
        }
    }

    [Fact]
    public async Task UltimoAcesso_VazioAteUsar_EDepoisSoODia()
    {
        var id = await CriarAsync(Ana);
        var client = await EntrarComoDonoAsync();
        (await ContaNaListaAsync(client, id)).GetProperty("ultimoAcesso").ValueKind.Should().Be(JsonValueKind.Null);

        var antes = TimeProvider.System.HojeEmBrasilia();
        (await (await EntrarAsync(Ana)).GetAsync("/api/usuarios/me")).EnsureSuccessStatusCode();
        var depois = TimeProvider.System.HojeEmBrasilia();

        (await ContaNaListaAsync(client, id)).GetProperty("ultimoAcesso").GetString()
            .Should().BeOneOf(antes.ToString("yyyy-MM-dd"), depois.ToString("yyyy-MM-dd"));
    }

    private static async Task<JsonElement> ContaNaListaAsync(HttpClient client, int id) =>
        (await client.GetFromJsonAsync<JsonElement>("/api/admin/usuarios")).EnumerateArray().Single(c => c.GetProperty("id").GetInt32() == id);
}
