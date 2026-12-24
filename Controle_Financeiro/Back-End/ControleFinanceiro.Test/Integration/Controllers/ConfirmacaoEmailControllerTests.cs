using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class ConfirmacaoEmailControllerTests : IClassFixture<ConfirmacaoEmailFactory>
{
    private const string Senha = "senha1234";

    private readonly ConfirmacaoEmailFactory _factory;

    public ConfirmacaoEmailControllerTests(ConfirmacaoEmailFactory factory)
    {
        _factory = factory;
    }

    private static async Task<JsonElement> CorpoAsync(HttpResponseMessage resposta) =>
        await resposta.Content.ReadFromJsonAsync<JsonElement>();

    /// <summary>Entra e devolve o que o login disse sobre a confirmação.</summary>
    private static async Task<bool> EntrarAsync(HttpClient client, string email, string senha = Senha)
    {
        var resposta = await client.PostAsJsonAsync("/api/auth/login", new { Email = email, Senha = senha });
        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        var corpo = await CorpoAsync(resposta);
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", corpo.GetProperty("token").GetString());
        return corpo.GetProperty("emailConfirmado").GetBoolean();
    }

    private static Task<HttpResponseMessage> CriarCartaoAsync(HttpClient client) =>
        client.PostAsJsonAsync("/api/Cartao", new { Nome = "Nubank", Imagem = "cartao-roxo", DiaFechamento = 10, DiaVencimento = 17 });

    private static async Task<bool> ConfirmadoNaContaAsync(HttpClient client)
    {
        var resposta = await client.GetAsync("/api/usuarios/me");
        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        return (await CorpoAsync(resposta)).GetProperty("emailConfirmado").GetBoolean();
    }

    [Fact]
    public async Task FluxoCompleto_OMesmoJwtPassaDepoisDeConfirmar()
    {
        const string email = "fluxo@confirmacao.test";
        var client = _factory.ClienteComIp("10.2.0.1");
        await _factory.CadastrarAsync(client, email, Senha);
        (await EntrarAsync(client, email)).Should().BeFalse();

        var bloqueada = await CriarCartaoAsync(client);
        bloqueada.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        var corpo = await CorpoAsync(bloqueada);
        corpo.GetProperty("codigo").GetString().Should().Be("EMAIL_NAO_CONFIRMADO");
        corpo.GetProperty("mensagem").GetString().Should().Be(ConfirmacaoEmailOpcoes.MensagemNaoConfirmado);
        var usuarioId = (await _factory.UsuarioAsync(email)).Id;
        (await _factory.NoBancoAsync(db => db.Cartao.CountAsync(c => c.UsuarioId == usuarioId))).Should().Be(0);
        (await ConfirmadoNaContaAsync(client)).Should().BeFalse();

        var token = await _factory.EsperarTokenAsync(email, 0);
        var semLogin = _factory.ClienteComIp("10.2.0.2");
        (await semLogin.PostAsJsonAsync("/api/auth/confirmar-email", new { Token = token }))
            .StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await ConfirmadoNaContaAsync(client)).Should().BeTrue();
        (await CriarCartaoAsync(client)).IsSuccessStatusCode.Should().BeTrue();
        (await EntrarAsync(client, email)).Should().BeTrue();

        var reuso = await semLogin.PostAsJsonAsync("/api/auth/confirmar-email", new { Token = token });
        reuso.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await CorpoAsync(reuso)).GetProperty("mensagem").GetString().Should().Be(ConfirmacaoEmailOpcoes.MensagemLinkInvalido);
    }

    [Fact]
    public async Task TodasAsRotasComLogin_FicamBloqueadas_MenosAContaEOEnvioDoLink()
    {
        const string email = "rotas@confirmacao.test";
        var client = _factory.ClienteComIp("10.2.0.3");
        await _factory.CadastrarAsync(client, email, Senha);
        await EntrarAsync(client, email);

        var livres = new List<string>();
        var bloqueadas = 0;
        foreach (var rota in _factory.Services.GetRequiredService<EndpointDataSource>().Endpoints.OfType<RouteEndpoint>())
        {
            if (rota.Metadata.GetMetadata<IAuthorizeData>() is null)
                continue;

            var metodo = rota.Metadata.GetMetadata<HttpMethodMetadata>()!.HttpMethods.Single();
            var caminho = "/" + Regex.Replace(rota.RoutePattern.RawText!, @"\{[^}]+\}", "1");
            var resposta = await client.SendAsync(new HttpRequestMessage(new HttpMethod(metodo), caminho)
            {
                Content = metodo is "GET" or "DELETE" ? null : JsonContent.Create(new { }),
            });

            if (resposta.StatusCode == HttpStatusCode.Forbidden
                && (await resposta.Content.ReadAsStringAsync()).Contains(ConfirmacaoEmailOpcoes.CodigoNaoConfirmado))
                bloqueadas++;
            else
                livres.Add($"{metodo} {caminho}".ToLowerInvariant());
        }

        livres.Should().BeEquivalentTo("get /api/usuarios/me", "post /api/auth/enviar-confirmacao");
        bloqueadas.Should().BeGreaterThan(15);
    }

    [Fact]
    public async Task ContaQueJaExistia_PedeOLinkPeloModal_ELimiteDeTresPorHora()
    {
        const string email = "antiga@confirmacao.test";
        await _factory.NoBancoAsync(async db =>
        {
            db.Usuario.Add(new Usuario("Conta Antiga", new DateOnly(1990, 1, 1), email, BCrypt.Net.BCrypt.HashPassword(Senha)));
            return await db.SaveChangesAsync();
        });
        var client = _factory.ClienteComIp("10.2.0.4");
        (await EntrarAsync(client, email)).Should().BeFalse();

        for (var i = 0; i < 3; i++)
            (await client.PostAsync("/api/auth/enviar-confirmacao", null)).StatusCode.Should().Be(HttpStatusCode.NoContent);
        var quarto = await client.PostAsync("/api/auth/enviar-confirmacao", null);

        quarto.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await CorpoAsync(quarto)).GetProperty("mensagem").GetString().Should().Be(ConfirmacaoEmailOpcoes.MensagemMuitosPedidos);
        _factory.QuantidadeEnviada(email).Should().Be(3);
    }

    [Fact]
    public async Task EnviarConfirmacao_SemLogin_Retorna401()
    {
        (await _factory.ClienteComIp("10.2.0.5").PostAsync("/api/auth/enviar-confirmacao", null))
            .StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task TokenDeUmFluxo_NaoServeNoOutro_ETrocarASenhaConfirmaOEmail()
    {
        const string email = "cruzado@confirmacao.test";
        var client = _factory.ClienteComIp("10.2.0.6");
        await _factory.CadastrarAsync(client, email, Senha);
        var tokenConfirmacao = await _factory.EsperarTokenAsync(email, 0);
        await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = email });
        var tokenSenha = await _factory.EsperarTokenAsync(email, 1);

        (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = tokenConfirmacao, NovaSenha = "senhaNova123" }))
            .StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await client.PostAsJsonAsync("/api/auth/confirmar-email", new { Token = tokenSenha }))
            .StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await EntrarAsync(client, email)).Should().BeFalse();

        client.DefaultRequestHeaders.Authorization = null;
        (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = tokenSenha, NovaSenha = "senhaNova123" }))
            .StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await EntrarAsync(client, email, "senhaNova123")).Should().BeTrue();
        (await client.PostAsJsonAsync("/api/auth/login", new { Email = email, Senha }))
            .StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task ConfirmarEmail_AcimaDoLimitePorIp_Retorna429()
    {
        var client = _factory.ClienteComIp("10.2.0.7");
        for (var i = 0; i < 10; i++)
            (await client.PostAsJsonAsync("/api/auth/confirmar-email", new { Token = "x" }))
                .StatusCode.Should().Be(HttpStatusCode.BadRequest);

        (await client.PostAsJsonAsync("/api/auth/confirmar-email", new { Token = "x" }))
            .StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
    }

    [Fact]
    public async Task Cadastro_GuardaADataDeCriacao()
    {
        const string email = "data@confirmacao.test";
        await _factory.CadastrarAsync(_factory.ClienteComIp("10.2.0.8"), email, Senha);

        var usuario = await _factory.UsuarioAsync(email);

        usuario.CriadoEm.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromMinutes(1));
        usuario.EmailConfirmadoEm.Should().BeNull();
    }
}

public class ConfirmacaoEmailComFalhaTests
{
    [Fact]
    public async Task ProvedorForaDoAr_NaoDesfazOCadastro_EOModalRecebeAMensagem()
    {
        using var factory = new ConfirmacaoEmailFactory();
        factory.Email.Falhar = true;
        var client = factory.ClienteComIp("10.3.0.1");
        await factory.CadastrarAsync(client, "falha@confirmacao.test", "senha1234");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(
            "Bearer", await Helpers.AuthHelper.ObterTokenAsync(client, "falha@confirmacao.test", "senha1234"));

        var resposta = await client.PostAsync("/api/auth/enviar-confirmacao", null);

        resposta.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await resposta.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("mensagem").GetString()
            .Should().Be(ConfirmacaoEmailOpcoes.MensagemEnvioIndisponivel);
    }

    [Fact]
    public async Task Desligada_NinguemEBloqueado_ENenhumLinkSai()
    {
        using var factory = new RecuperacaoSenhaFactory(); // Desliga a confirmação, como os outros testes.
        var client = factory.ClienteComIp("10.3.0.2");
        await factory.CadastrarAsync(client, "desligada@confirmacao.test", "senha1234");
        var login = await client.PostAsJsonAsync("/api/auth/login", new { Email = "desligada@confirmacao.test", Senha = "senha1234" });
        var corpo = await login.Content.ReadFromJsonAsync<JsonElement>();
        corpo.GetProperty("emailConfirmado").GetBoolean().Should().BeTrue();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", corpo.GetProperty("token").GetString());

        (await client.GetAsync("/api/categorias")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await (await client.GetAsync("/api/usuarios/me")).Content.ReadFromJsonAsync<JsonElement>())
            .GetProperty("emailConfirmado").GetBoolean().Should().BeTrue();
        factory.QuantidadeEnviada("desligada@confirmacao.test").Should().Be(0);
    }

    [Fact]
    public void Padrao_ExigeAConfirmacaoELimitaEm200PorDia()
    {
        var opcoes = new ConfirmacaoEmailOpcoes();

        opcoes.Obrigatoria.Should().BeTrue();
        opcoes.LimiteDiario.Should().Be(200);
    }
}
