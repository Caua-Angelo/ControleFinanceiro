using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Test.Integration.Helpers;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using System.Net;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class RecuperacaoSenhaControllerTests : IClassFixture<RecuperacaoSenhaFactory>
{
    private readonly RecuperacaoSenhaFactory _factory;

    public RecuperacaoSenhaControllerTests(RecuperacaoSenhaFactory factory)
    {
        _factory = factory;
    }

    private static async Task<string> MensagemAsync(HttpResponseMessage resposta) =>
        (await resposta.Content.ReadFromJsonAsync<Dictionary<string, string>>())!["mensagem"];

    [Fact]
    public async Task EsqueciSenha_RespostaIgualParaEmailComESemConta()
    {
        var client = _factory.ClienteComIp("10.0.0.1");
        await _factory.CadastrarAsync(client, "neutro@teste.com", "senha123");

        var comConta = await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = "neutro@teste.com" });
        var semConta = await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = "ninguem@teste.com" });

        comConta.StatusCode.Should().Be(HttpStatusCode.OK);
        semConta.StatusCode.Should().Be(comConta.StatusCode);
        (await semConta.Content.ReadAsStringAsync()).Should().Be(await comConta.Content.ReadAsStringAsync());
        (await MensagemAsync(comConta)).Should().Be("Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.");

        await _factory.EsperarTokenAsync("neutro@teste.com", 0);
        await Task.Delay(200);
        _factory.QuantidadeEnviada("ninguem@teste.com").Should().Be(0);
    }

    [Fact]
    public async Task EsqueciSenha_EmailInvalido_Retorna400()
    {
        var client = _factory.ClienteComIp("10.0.0.2");

        var resposta = await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = "nao-e-email" });

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task FluxoCompleto_SenhaNovaEntra_AntigaNao_ELinkNaoServeDuasVezes()
    {
        var client = _factory.ClienteComIp("10.0.0.3");
        await _factory.CadastrarAsync(client, "fluxo@teste.com", "senhaAntiga1");

        await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = "Fluxo@Teste.com " });
        var token = await _factory.EsperarTokenAsync("fluxo@teste.com", 0);

        var troca = await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = token, NovaSenha = "senhaNova123" });
        troca.StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await client.PostAsJsonAsync("/api/auth/login", new { Email = "fluxo@teste.com", Senha = "senhaNova123" }))
            .StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.PostAsJsonAsync("/api/auth/login", new { Email = "fluxo@teste.com", Senha = "senhaAntiga1" }))
            .StatusCode.Should().Be(HttpStatusCode.Unauthorized);

        var reuso = await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = token, NovaSenha = "outraSenha123" });
        reuso.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await MensagemAsync(reuso)).Should().Be(RecuperacaoSenhaOpcoes.MensagemLinkInvalido);
    }

    [Fact]
    public async Task RedefinirSenha_SenhaCurta_Retorna400()
    {
        var client = _factory.ClienteComIp("10.0.0.4");

        var resposta = await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = "qualquer", NovaSenha = "123" });

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await MensagemAsync(resposta)).Should().Be(RecuperacaoSenhaOpcoes.MensagemSenhaCurta);
    }

    [Fact]
    public async Task EsqueciSenha_SextoPedidoDoMesmoIp_Retorna429()
    {
        var client = _factory.ClienteComIp("10.0.0.5");
        var outroIp = _factory.ClienteComIp("10.0.0.6");

        for (var i = 0; i < 5; i++)
            (await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = $"limite{i}@teste.com" }))
                .StatusCode.Should().Be(HttpStatusCode.OK);

        var sexto = await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = "limite@teste.com" });

        sexto.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await MensagemAsync(sexto)).Should().Be("Muitas tentativas. Tente de novo em alguns minutos.");
        (await outroIp.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = "limite@teste.com" }))
            .StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task RedefinirSenha_DecimaPrimeiraTrocaDoMesmoIp_Retorna429()
    {
        var client = _factory.ClienteComIp("10.0.0.7");

        for (var i = 0; i < 10; i++)
            (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = "x", NovaSenha = "senhaNova123" }))
                .StatusCode.Should().Be(HttpStatusCode.BadRequest);

        (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = "x", NovaSenha = "senhaNova123" }))
            .StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
    }
}
