using ControleFinanceiro.Application.DTO.Auth;
using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class LoginGoogleTests : IClassFixture<LoginGoogleFactory>
{
    private readonly LoginGoogleFactory _factory;

    public LoginGoogleTests(LoginGoogleFactory factory)
    {
        _factory = factory;
        _factory.Google.Configurado = true;
    }

    private static ContaGoogle Conta(string email, string? nome = "Ana Souza", bool garantido = true) =>
        new($"sub-{email}", email, nome, garantido);

    private static async Task<LoginResponseDto> LerAsync(HttpResponseMessage resposta)
    {
        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        return (await resposta.Content.ReadFromJsonAsync<LoginResponseDto>())!;
    }

    private Task<HttpResponseMessage> EntrarComSenhaAsync(string email, string senha) =>
        _factory.CreateClient().PostAsJsonAsync("/api/auth/login", new { email, senha });

    private Task<int> ContarAsync(string email) => _factory.NoBancoAsync(db => db.Usuario.CountAsync(u => u.Email == email));

    [Fact]
    public async Task ContaNova_NasceConfirmadaESemSenha_EAbreDeNovoAMesma()
    {
        var login = await LerAsync(await _factory.EntrarAsync(Conta("nova@gmail.com")));

        login.EmailConfirmado.Should().BeTrue();
        var eu = (await _factory.ComToken(login.Token).GetFromJsonAsync<UsuarioConsultarDTO>("/api/usuarios/me"))!;
        eu.Nome.Should().Be("Ana Souza");
        eu.TemSenha.Should().BeFalse();
        _factory.Google.UltimoPedido!.EnderecoDeVolta.Should().Be("https://octapod.com.br/entrar-google");

        await LerAsync(await _factory.EntrarAsync(Conta("nova@gmail.com")));
        (await ContarAsync("nova@gmail.com")).Should().Be(1);
        _factory.QuantidadeEnviada("nova@gmail.com").Should().Be(0);
        (await EntrarComSenhaAsync("nova@gmail.com", "")).StatusCode.Should().NotBe(HttpStatusCode.OK);
        (await EntrarComSenhaAsync("nova@gmail.com", "qualquer123")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Theory]
    [InlineData(false, 2)]
    [InlineData(true, 30)]
    public async Task DuracaoDoLoginSegueAEscolha(bool manter, int dias)
    {
        var login = await LerAsync(await _factory.EntrarAsync(Conta($"prazo{dias}@gmail.com"), manter));

        new JwtSecurityTokenHandler().ReadJwtToken(login.Token).ValidTo
            .Should().BeCloseTo(DateTime.UtcNow.AddDays(dias), TimeSpan.FromMinutes(2));
    }

    [Fact]
    public async Task ContaConfirmadaComSenha_LigaNaMesma_EASenhaEOsLoginsDeAntesCaem()
    {
        const string email = "antiga@gmail.com";
        await _factory.CadastrarAsync(_factory.CreateClient(), email, "senha1234");
        await ConfirmarAsync(email);
        var antes = await _factory.UsuarioAsync(email);
        var sessaoAberta = (await LerAsync(await EntrarComSenhaAsync(email, "senha1234"))).Token;

        var peloGoogle = (await LerAsync(await _factory.EntrarAsync(Conta(email)))).Token;

        var depois = await _factory.UsuarioAsync(email);
        depois.Id.Should().Be(antes.Id);
        depois.GoogleId.Should().Be($"sub-{email}");
        depois.Nome.Should().Be("Fulano");
        (await EntrarComSenhaAsync(email, "senha1234")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await _factory.ComToken(sessaoAberta).GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await _factory.ComToken(peloGoogle).GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task SenhaCriadaDepoisDeLigar_ContinuaValendoNasProximasEntradas()
    {
        const string email = "criou-senha@gmail.com";
        await LerAsync(await _factory.EntrarAsync(Conta(email)));
        var client = _factory.CreateClient();
        await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { email });
        var token = await _factory.EsperarTokenAsync(email, 0);
        (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { token, novaSenha = "daDona123" })).EnsureSuccessStatusCode();

        await LerAsync(await _factory.EntrarAsync(Conta(email)));

        await LerAsync(await EntrarComSenhaAsync(email, "daDona123"));
    }

    [Fact]
    public async Task LigarOGoogle_CancelaATrocaDeEmailEmAberto()
    {
        const string email = "troca-aberta@gmail.com", outro = "outro-endereco@troca.test";
        await _factory.CadastrarAsync(_factory.CreateClient(), email, "senha1234");
        await ConfirmarAsync(email);
        var sessao = _factory.ComToken((await LerAsync(await EntrarComSenhaAsync(email, "senha1234"))).Token);
        (await sessao.PostAsJsonAsync("/api/usuarios/me/email", new { novoEmail = outro, senha = "senha1234" })).EnsureSuccessStatusCode();
        var token = await _factory.EsperarTokenAsync(outro, 0);

        await LerAsync(await _factory.EntrarAsync(Conta(email)));

        (await _factory.CreateClient().PostAsJsonAsync("/api/auth/confirmar-email", new { token })).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ContarAsync(email)).Should().Be(1);
    }

    [Fact]
    public async Task CadastroDeOutraPessoaSemConfirmar_PerdeASenhaEOsLogins()
    {
        const string email = "vitima@gmail.com";
        await _factory.CadastrarAsync(_factory.CreateClient(), email, "doInvasor1");
        var doInvasor = (await LerAsync(await EntrarComSenhaAsync(email, "doInvasor1"))).Token;

        var login = await LerAsync(await _factory.EntrarAsync(Conta(email)));

        login.EmailConfirmado.Should().BeTrue();
        (await EntrarComSenhaAsync(email, "doInvasor1")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await _factory.ComToken(doInvasor).GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await _factory.ComToken(login.Token).GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task EmailTrocadoNoOctapod_ContinuaAbrindoAMesmaConta()
    {
        await LerAsync(await _factory.EntrarAsync(Conta("trocou@gmail.com")));
        await _factory.NoBancoAsync(async db =>
        {
            (await db.Usuario.SingleAsync(u => u.Email == "trocou@gmail.com")).TrocarEmail("novo@outro.com", DateTime.UtcNow);
            return await db.SaveChangesAsync();
        });

        await LerAsync(await _factory.EntrarAsync(Conta("trocou@gmail.com")));

        (await ContarAsync("trocou@gmail.com")).Should().Be(0);
    }

    [Fact]
    public async Task EmailDeOutroProvedor_ComConta_PedeASenhaENaoLiga()
    {
        const string email = "ana@outlook.com";
        await _factory.CadastrarAsync(_factory.CreateClient(), email, "senha1234");

        var resposta = await _factory.EntrarAsync(Conta(email, garantido: false));

        resposta.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await resposta.Content.ReadAsStringAsync()).Should().Contain("Entre com a sua senha.");
        (await _factory.UsuarioAsync(email)).GoogleId.Should().BeNull();
    }

    [Fact]
    public async Task EmailDeOutroProvedor_SemConta_PrecisaConfirmar_EOLinkDeSenhaDesligaOGoogle()
    {
        const string email = "bia@outlook.com";

        var login = await LerAsync(await _factory.EntrarAsync(Conta(email, garantido: false)));

        login.EmailConfirmado.Should().BeFalse();
        await _factory.EsperarTokenAsync(email, 0);
        (await _factory.ComToken(login.Token).GetAsync("/api/transacoes")).StatusCode.Should().Be(HttpStatusCode.Forbidden);

        // A dona da caixa de entrada cria a senha: quem entrou pelo Google antes dela perde o acesso.
        var client = _factory.CreateClient();
        await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { email });
        var token = await _factory.EsperarTokenAsync(email, 1);
        (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { token, novaSenha = "daDona123" })).EnsureSuccessStatusCode();
        (await _factory.EntrarAsync(Conta(email, garantido: false))).StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task OutraContaDoGoogleComOMesmoEmail_ERecusadaSemTrocarALigacao()
    {
        await LerAsync(await _factory.EntrarAsync(Conta("ligada@gmail.com")));

        (await _factory.EntrarAsync(Conta("ligada@gmail.com") with { Id = "outro" })).StatusCode.Should().Be(HttpStatusCode.BadRequest);

        (await _factory.UsuarioAsync("ligada@gmail.com")).GoogleId.Should().Be("sub-ligada@gmail.com");
    }

    [Theory]
    [InlineData("codigo-que-o-google-recusa", LoginGoogleFactory.Site, "n")]
    [InlineData("bom", "https://site-falso.com", "n")]
    [InlineData("bom", null, "n")]
    [InlineData("bom", LoginGoogleFactory.Site, null)]
    [InlineData(null, LoginGoogleFactory.Site, "n")]
    public async Task PedidoRecusado_NaoCriaConta(string? codigo, string? site, string? nonce)
    {
        _factory.Google.Contas["bom"] = Conta("recusado@gmail.com");

        var resposta = await _factory.CreateClient().PostAsJsonAsync("/api/auth/google", new { codigo, verificador = "v", nonce, site });

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ContarAsync("recusado@gmail.com")).Should().Be(0);
    }

    [Fact]
    public async Task SemConfiguracao_Responde404()
    {
        _factory.Google.Configurado = false;

        (await _factory.EntrarAsync(Conta("desligado@gmail.com"))).StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    private sealed class ComLimite : LoginGoogleFactory
    {
        protected override bool UsarLimitesReais => true;
    }

    [Fact]
    public async Task DecimaPrimeiraTentativaDoMesmoIp_Retorna429_SemTravarALoginComSenha()
    {
        await using var factory = new ComLimite();
        var client = factory.ClienteComIp("203.0.113.77");
        for (var i = 0; i < 10; i++)
            (await factory.EntrarAsync(Conta("limite@gmail.com"), client: client)).StatusCode.Should().Be(HttpStatusCode.OK);

        (await factory.EntrarAsync(Conta("limite@gmail.com"), client: client)).StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await client.PostAsJsonAsync("/api/auth/login", new { email = "x@teste.com", senha = "errada123" }))
            .StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    private async Task ConfirmarAsync(string email)
    {
        var token = await _factory.EsperarTokenAsync(email, 0);
        (await _factory.CreateClient().PostAsJsonAsync("/api/auth/confirmar-email", new { token })).EnsureSuccessStatusCode();
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task ContaBloqueada_NaoEntraPeloGoogle_NemLigaAContaDele(bool jaLigada)
    {
        var email = jaLigada ? "ligada@bloqueio.test" : "sem-google@bloqueio.test";
        if (jaLigada)
            await LerAsync(await _factory.EntrarAsync(Conta(email)));
        else
            await _factory.CadastrarAsync(_factory.CreateClient(), email, "senha1234");
        await _factory.NoBancoAsync(async db =>
        {
            (await db.Usuario.SingleAsync(u => u.Email == email)).Bloquear(DateTime.UtcNow);
            return await db.SaveChangesAsync();
        });

        var resposta = await _factory.EntrarAsync(Conta(email));

        resposta.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await resposta.Content.ReadAsStringAsync()).Should().Contain("bloqueada");
        var conta = await _factory.UsuarioAsync(email);
        conta.GoogleId.Should().Be(jaLigada ? $"sub-{email}" : null);
        conta.TemSenha.Should().Be(!jaLigada);
    }
}
