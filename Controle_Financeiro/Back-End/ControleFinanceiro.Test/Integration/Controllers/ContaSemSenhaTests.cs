using ControleFinanceiro.Application.DTO.Auth;
using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using System.Net;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class ContaSemSenhaTests : IClassFixture<LoginGoogleFactory>
{
    private readonly LoginGoogleFactory _factory;

    public ContaSemSenhaTests(LoginGoogleFactory factory)
    {
        _factory = factory;
    }

    private async Task<HttpClient> EntrarAsync(string email)
    {
        var resposta = await _factory.EntrarAsync(new ContaGoogle($"sub-{email}", email, "Ana", true));
        return _factory.ComToken((await resposta.Content.ReadFromJsonAsync<LoginResponseDto>())!.Token);
    }

    [Theory]
    [InlineData("")]
    [InlineData("qualquer123")]
    public async Task OQuePedeASenhaERecusado_ENadaMuda(string senha)
    {
        var email = $"sem-senha-{senha}@gmail.com";
        var client = await EntrarAsync(email);

        HttpResponseMessage[] respostas =
        [
            await client.SendAsync(new HttpRequestMessage(HttpMethod.Delete, "/api/usuarios/me") { Content = JsonContent.Create(new { senha }) }),
            await client.PutAsJsonAsync("/api/usuarios/me/senha", new { senhaAtual = senha, novaSenha = "novaSenha123" }),
            await client.PostAsJsonAsync("/api/usuarios/me/email", new { novoEmail = "outro@teste.com", senha }),
        ];

        respostas.Should().AllSatisfy(r => r.StatusCode.Should().Be(HttpStatusCode.BadRequest));
        var conta = await _factory.UsuarioAsync(email);
        conta.TemSenha.Should().BeFalse();
        _factory.QuantidadeEnviada("outro@teste.com").Should().Be(0);
    }

    [Fact]
    public async Task CriarAPrimeiraSenhaPeloLink_DeixaEntrarDosDoisJeitos()
    {
        const string email = "cria-senha@gmail.com";
        var client = await EntrarAsync(email);

        (await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { email })).EnsureSuccessStatusCode();
        var token = await _factory.EsperarTokenAsync(email, 0);
        (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { token, novaSenha = "minhaSenha1" })).EnsureSuccessStatusCode();

        (await client.PostAsJsonAsync("/api/auth/login", new { email, senha = "minhaSenha1" })).StatusCode.Should().Be(HttpStatusCode.OK);
        var peloGoogle = await EntrarAsync(email);
        (await peloGoogle.GetFromJsonAsync<UsuarioConsultarDTO>("/api/usuarios/me"))!.TemSenha.Should().BeTrue();
    }
}
