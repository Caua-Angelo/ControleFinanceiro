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

public class TrocaEmailControllerTests : IClassFixture<ConfirmacaoEmailFactory>
{
    private const string Senha = "senha1234";

    private readonly ConfirmacaoEmailFactory _factory;

    public TrocaEmailControllerTests(ConfirmacaoEmailFactory factory) => _factory = factory;

    private async Task CriarContaAsync(string email) =>
        await _factory.NoBancoAsync(async db =>
        {
            var usuario = new Usuario("Conta Teste", new DateOnly(1990, 1, 1), email, BCrypt.Net.BCrypt.HashPassword(Senha));
            usuario.ConfirmarEmail(DateTime.UtcNow);
            db.Usuario.Add(usuario);
            return await db.SaveChangesAsync();
        });

    private async Task<HttpClient> EntrarAsync(string email, string ip)
    {
        await CriarContaAsync(email);
        var client = _factory.ClienteComIp(ip);
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", await AuthHelper.ObterTokenAsync(client, email, Senha));
        return client;
    }

    private static Task<HttpResponseMessage> PedirAsync(HttpClient client, string novoEmail, string senha = Senha) =>
        client.PostAsJsonAsync("/api/usuarios/me/email", new { NovoEmail = novoEmail, Senha = senha });

    private Task<HttpResponseMessage> ConfirmarAsync(string token, string ip) =>
        _factory.ClienteComIp(ip).PostAsJsonAsync("/api/auth/confirmar-email", new { Token = token });

    private async Task<HttpStatusCode> LoginAsync(string email, string ip) =>
        (await _factory.ClienteComIp(ip).PostAsJsonAsync("/api/auth/login", new { Email = email, Senha })).StatusCode;

    private static async Task RecusadoAsync(HttpResponseMessage resposta, HttpStatusCode status, string mensagem)
    {
        resposta.StatusCode.Should().Be(status);
        (await resposta.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("mensagem").GetString().Should().Be(mensagem);
    }

    [Fact]
    public async Task FluxoCompleto_SoTrocaDepoisDoLink_EEncerraOAcessoPeloEmailAntigo()
    {
        const string antigo = "antigo@troca.test", novo = "novo@troca.test";
        var client = await EntrarAsync(antigo, "10.4.0.1");
        (await client.PostAsJsonAsync("/api/Cartao", new { Nome = "Nubank", Imagem = "cartao-roxo", DiaFechamento = 10, DiaVencimento = 17 })).EnsureSuccessStatusCode();
        var id = (await _factory.UsuarioAsync(antigo)).Id;

        (await PedirAsync(client, " Novo@Troca.test ")).StatusCode.Should().Be(HttpStatusCode.NoContent);
        var token = await _factory.EsperarTokenAsync(novo, 0);
        (await LoginAsync(antigo, "10.4.0.2")).Should().Be(HttpStatusCode.OK);
        (await LoginAsync(novo, "10.4.0.2")).Should().Be(HttpStatusCode.Unauthorized);

        await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = antigo });
        var tokenSenha = await _factory.EsperarTokenAsync(antigo, 0);

        (await ConfirmarAsync(token, "10.4.0.2")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await LoginAsync(novo, "10.4.0.2")).Should().Be(HttpStatusCode.OK);
        (await LoginAsync(antigo, "10.4.0.2")).Should().Be(HttpStatusCode.Unauthorized);
        (await client.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = tokenSenha, NovaSenha = "senhaNova123" }))
            .StatusCode.Should().Be(HttpStatusCode.BadRequest);
        _factory.Email.AvisosDeTroca.Should().Contain(antigo);

        var usuario = await _factory.UsuarioAsync(novo);
        usuario.Id.Should().Be(id);
        usuario.EmailConfirmadoEm.Should().NotBeNull();
        (await _factory.NoBancoAsync(db => Task.FromResult(db.Cartao.Count(c => c.UsuarioId == id)))).Should().Be(1);
        (await ConfirmarAsync(token, "10.4.0.2")).StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task SenhaNova_CancelaATrocaEmAberto_SemMexerNaDosOutros(bool peloLink)
    {
        var caso = peloLink ? "link" : "perfil";
        var antigo = $"antigo-{caso}@cancela.test";
        var (novo, doOutro) = ($"novo-{caso}@cancela.test", $"novo-outro-{caso}@cancela.test");
        var ip = peloLink ? "10.4.1.1" : "10.4.1.2";
        var client = await EntrarAsync(antigo, ip);
        var outro = await EntrarAsync($"outro-{caso}@cancela.test", ip);
        (await PedirAsync(client, novo)).EnsureSuccessStatusCode();
        (await PedirAsync(outro, doOutro)).EnsureSuccessStatusCode();
        var token = await _factory.EsperarTokenAsync(novo, 0);

        if (peloLink)
        {
            await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = antigo });
            var tokenSenha = await _factory.EsperarTokenAsync(antigo, 0);
            (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = tokenSenha, NovaSenha = "senhaNova123" })).EnsureSuccessStatusCode();
        }
        else
            (await client.PutAsJsonAsync("/api/usuarios/me/senha", new { SenhaAtual = Senha, NovaSenha = "senhaNova123" })).EnsureSuccessStatusCode();

        (await ConfirmarAsync(token, ip)).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await _factory.UsuarioAsync(antigo)).Should().NotBeNull();
        (await ConfirmarAsync(await _factory.EsperarTokenAsync(doOutro, 0), ip)).StatusCode.Should().Be(HttpStatusCode.NoContent);

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", await AuthHelper.ObterTokenAsync(client, antigo, "senhaNova123"));
        (await PedirAsync(client, novo, "senhaNova123")).EnsureSuccessStatusCode();
        (await ConfirmarAsync(await _factory.EsperarTokenAsync(novo, 1), ip)).StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task PedidoRecusado_NaoEnviaNada_EASessaoContinua()
    {
        const string email = "recusas@troca.test";
        await CriarContaAsync("ocupado@troca.test");
        var client = await EntrarAsync(email, "10.4.0.3");

        await RecusadoAsync(await PedirAsync(client, "livre@troca.test", "errada123"), HttpStatusCode.BadRequest, "Senha incorreta.");
        await RecusadoAsync(await PedirAsync(client, "livre@troca.test", ""), HttpStatusCode.BadRequest, "Senha incorreta.");
        await RecusadoAsync(await PedirAsync(client, "OCUPADO@troca.test"), HttpStatusCode.Conflict, "Já existe uma conta com este e-mail. Entre nela ou use outro.");
        await RecusadoAsync(await PedirAsync(client, "Recusas@troca.test"), HttpStatusCode.BadRequest, ConfirmacaoEmailOpcoes.MensagemMesmoEmail);
        await RecusadoAsync(await PedirAsync(client, "sem-arroba"), HttpStatusCode.BadRequest, ConfirmacaoEmailOpcoes.MensagemEmailInvalido);
        await RecusadoAsync(await PedirAsync(client, new string('a', 250) + "@troca.test"), HttpStatusCode.BadRequest, ConfirmacaoEmailOpcoes.MensagemEmailInvalido);

        _factory.QuantidadeEnviada("livre@troca.test").Should().Be(0);
        _factory.QuantidadeEnviada("ocupado@troca.test").Should().Be(0);
        (await client.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task EmailOcupadoAntesDoClique_RecusaEMantemOAntigo()
    {
        const string email = "intervalo@troca.test", disputado = "disputado@troca.test";
        var client = await EntrarAsync(email, "10.4.0.4");
        await PedirAsync(client, disputado);
        var token = await _factory.EsperarTokenAsync(disputado, 0);
        await CriarContaAsync(disputado);

        await RecusadoAsync(await ConfirmarAsync(token, "10.4.0.5"), HttpStatusCode.Conflict, "Já existe uma conta com este e-mail. Entre nela ou use outro.");

        (await LoginAsync(email, "10.4.0.5")).Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task QuartoPedidoNaHora_Retorna429()
    {
        var client = await EntrarAsync("limite@troca.test", "10.4.0.6");
        for (var i = 0; i < 3; i++)
            (await PedirAsync(client, "limite-novo@troca.test")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        await RecusadoAsync(await PedirAsync(client, "limite-novo@troca.test"), HttpStatusCode.TooManyRequests,
            ConfirmacaoEmailOpcoes.MensagemMuitosPedidos);
        _factory.QuantidadeEnviada("limite-novo@troca.test").Should().Be(3);
    }

    [Fact]
    public async Task MuitasSenhasErradas_ParaPorIp()
    {
        var client = await EntrarAsync("forca@troca.test", "10.4.0.7");
        for (var i = 0; i < 10; i++)
            (await PedirAsync(client, "forca-novo@troca.test", "errada123")).StatusCode.Should().Be(HttpStatusCode.BadRequest);

        (await PedirAsync(client, "forca-novo@troca.test")).StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
    }
}
