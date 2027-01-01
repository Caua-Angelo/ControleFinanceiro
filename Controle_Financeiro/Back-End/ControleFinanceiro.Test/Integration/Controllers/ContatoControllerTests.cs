using System.Net;
using System.Net.Http.Json;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class ContatoControllerTests : IClassFixture<RecuperacaoSenhaFactory>
{
    public class TetoDeUmaPorDia : RecuperacaoSenhaFactory
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            builder.UseSetting("Contato:LimiteDiario", "1");
            builder.UseSetting("Contato:Email", "outro@exemplo.com");
        }
    }

    private readonly RecuperacaoSenhaFactory _factory;

    public ContatoControllerTests(RecuperacaoSenhaFactory factory)
    {
        _factory = factory;
        _factory.Email.FalharContato = false;
    }

    private static Task<HttpResponseMessage> EnviarAsync(
        HttpClient client, string? nome = "Ana Souza", string? email = "ana@exemplo.com", string? assunto = "duvida", string? mensagem = "Como importo o extrato?") =>
        client.PostAsJsonAsync("/api/contato", new { nome, email, assunto, mensagem });

    private List<MensagemDeContato> ComEmail(string email) =>
        _factory.Email.Contatos.Where(c => c.Contato.Email == email).Select(c => c.Contato).ToList();

    [Fact]
    public async Task Enviar_SemLogin_MandaParaQuemCuidaDoSite()
    {
        var resposta = await EnviarAsync(_factory.ClienteComIp("203.0.113.60"), nome: " Ana\r\nBcc: x ", email: " certo@exemplo.com ", assunto: "sugestao", mensagem: " Uma linha\nOutra ");

        resposta.StatusCode.Should().Be(HttpStatusCode.NoContent);
        ComEmail("certo@exemplo.com").Should().Equal(new MensagemDeContato("Ana Bcc: x", "certo@exemplo.com", "Sugestão", "Uma linha\nOutra"));
        _factory.Email.Contatos.Should().OnlyContain(c => c.Destinatario == "octapod.app@gmail.com");
    }

    [Theory]
    [InlineData("203.0.113.61", " ", "a@exemplo.com", "duvida", "Oi", "Escreva o seu nome")]
    [InlineData("203.0.113.62", "Ana", "sem-arroba", "duvida", "Oi", "e-mail informado")]
    [InlineData("203.0.113.63", "Ana", "<a@exemplo.com>", "duvida", "Oi", "e-mail informado")]
    [InlineData("203.0.113.64", "Ana", "a@exemplo.com", "outro", "Oi", "Escolha o assunto")]
    [InlineData("203.0.113.65", "Ana", "a@exemplo.com", null, "Oi", "Escolha o assunto")]
    [InlineData("203.0.113.66", "Ana", "a@exemplo.com", "duvida", null, "Escreva a mensagem")]
    public async Task Enviar_CampoInvalido_Retorna400ComOQueCorrigir(string ip, string nome, string email, string? assunto, string? mensagem, string esperado)
    {
        var antes = _factory.Email.Contatos.Count;

        var resposta = await EnviarAsync(_factory.ClienteComIp(ip), nome, email, assunto, mensagem);

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await resposta.Content.ReadAsStringAsync()).Should().Contain(esperado);
        _factory.Email.Contatos.Should().HaveCount(antes);
    }

    [Fact]
    public async Task Enviar_MensagemDeAte1000Letras()
    {
        var client = _factory.ClienteComIp("203.0.113.67");

        (await EnviarAsync(client, mensagem: new string('a', 1000))).StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await EnviarAsync(client, mensagem: new string('a', 1001))).StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Enviar_ServidorDeEmailForaDoAr_AvisaEMostraOEndereco()
    {
        _factory.Email.FalharContato = true;

        var resposta = await EnviarAsync(_factory.ClienteComIp("203.0.113.68"));

        resposta.StatusCode.Should().Be(HttpStatusCode.BadGateway);
        (await resposta.Content.ReadAsStringAsync()).Should().Contain("octapod.app@gmail.com");
    }

    [Fact]
    public async Task Enviar_SextaDoMesmoIp_Retorna429SemEnviar()
    {
        var client = _factory.ClienteComIp("203.0.113.69");
        for (var i = 0; i < 5; i++)
            (await EnviarAsync(client, email: "insistente@exemplo.com")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        var resposta = await EnviarAsync(client, email: "insistente@exemplo.com");

        resposta.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await resposta.Content.ReadFromJsonAsync<Dictionary<string, string>>())!["mensagem"].Should().Be(RecuperacaoSenhaOpcoes.MensagemMuitasTentativas);
        ComEmail("insistente@exemplo.com").Should().HaveCount(5);
    }

    [Fact]
    public async Task Enviar_TetoDoDia_ValeParaTodosOsIpsEMostraOEnderecoConfigurado()
    {
        using var factory = new TetoDeUmaPorDia();
        (await EnviarAsync(factory.ClienteComIp("203.0.113.70"))).StatusCode.Should().Be(HttpStatusCode.NoContent);

        var resposta = await EnviarAsync(factory.ClienteComIp("203.0.113.71"));

        resposta.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await resposta.Content.ReadAsStringAsync()).Should().Contain("outro@exemplo.com");
        factory.Email.Contatos.Should().ContainSingle().Which.Destinatario.Should().Be("outro@exemplo.com");
    }
}
