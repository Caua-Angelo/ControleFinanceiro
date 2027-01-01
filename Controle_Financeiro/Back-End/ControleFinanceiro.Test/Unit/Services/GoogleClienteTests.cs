using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Infra.Data.Services;
using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace ControleFinanceiro.Test.Unit.Services;

public class GoogleClienteTests
{
    private const string ClienteId = "octapod.apps.googleusercontent.com";
    private static readonly RsaSecurityKey Chave = new(RSA.Create(2048)) { KeyId = "chave-1" };
    private static readonly RsaSecurityKey OutraChave = new(RSA.Create(2048)) { KeyId = "chave-1" };
    private static readonly PedidoGoogle Pedido = new("codigo-1", "verificador-1", "nonce-1", "https://octapod.com.br/entrar-google");

    private sealed class GoogleFalso(Func<HttpResponseMessage> respostaDoToken) : HttpMessageHandler
    {
        public string Formulario { get; private set; } = "";

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            if (request.RequestUri!.ToString() == GoogleCliente.EnderecoDoToken)
            {
                Formulario = await request.Content!.ReadAsStringAsync(cancellationToken);
                return respostaDoToken();
            }

            request.RequestUri.Should().Be(GoogleCliente.EnderecoDasChaves);
            var publica = Chave.Rsa.ExportParameters(false);
            return Json(new
            {
                keys = new[]
                {
                    new { kty = "RSA", kid = "chave-1", use = "sig", alg = "RS256", n = Base64UrlEncoder.Encode(publica.Modulus), e = Base64UrlEncoder.Encode(publica.Exponent) },
                },
            });
        }
    }

    private static HttpResponseMessage Json(object corpo, HttpStatusCode status = HttpStatusCode.OK) =>
        new(status) { Content = new StringContent(JsonSerializer.Serialize(corpo), Encoding.UTF8, "application/json") };

    private static string Token(Action<Dictionary<string, object>>? mudar = null, SecurityKey? chave = null, DateTime? vence = null)
    {
        var dados = new Dictionary<string, object>
        {
            ["iss"] = "https://accounts.google.com",
            ["aud"] = ClienteId,
            ["sub"] = "123",
            ["email"] = "Ana@Gmail.com",
            ["email_verified"] = true,
            ["name"] = "Ana Souza",
            ["nonce"] = "nonce-1",
        };
        mudar?.Invoke(dados);
        var validade = vence ?? DateTime.UtcNow.AddHours(1);
        return new JsonWebTokenHandler { SetDefaultTimesOnTokenCreation = false }.CreateToken(new SecurityTokenDescriptor
        {
            Claims = dados,
            IssuedAt = validade.AddHours(-1),
            Expires = validade,
            SigningCredentials = new SigningCredentials(chave ?? Chave, SecurityAlgorithms.RsaSha256),
        });
    }

    private static Task<ContaGoogle?> IdentificarAsync(string token) =>
        Criar(new GoogleFalso(() => Json(new { id_token = token }))).IdentificarAsync(Pedido, CancellationToken.None);

    private static GoogleCliente Criar(HttpMessageHandler http, string? segredo = "segredo") =>
        new(new HttpClient(http), ClienteId, segredo, NullLogger<GoogleCliente>.Instance);

    [Fact]
    public async Task TrocaOCodigoPelaIdentidade()
    {
        var google = new GoogleFalso(() => Json(new { id_token = Token() }));

        var conta = await Criar(google).IdentificarAsync(Pedido, CancellationToken.None);

        conta.Should().Be(new ContaGoogle("123", "ana@gmail.com", "Ana Souza", EmailGarantido: true));
        google.Formulario.Should().Contain("grant_type=authorization_code").And.Contain("code=codigo-1")
            .And.Contain("code_verifier=verificador-1").And.Contain("client_secret=segredo")
            .And.Contain("redirect_uri=https%3A%2F%2Foctapod.com.br%2Fentrar-google");
    }

    [Theory]
    [InlineData("ana@empresa.com", "empresa.com", true)]
    [InlineData("ana@outlook.com", null, false)]
    [InlineData("ana@gmail.com.br", null, false)]
    public async Task SoGmailEWorkspaceGarantemOEmail(string email, string? dominio, bool garantido)
    {
        var conta = await IdentificarAsync(Token(d =>
        {
            d["email"] = email;
            if (dominio is not null) d["hd"] = dominio;
        }));

        conta!.EmailGarantido.Should().Be(garantido);
    }

    public static TheoryData<string> Recusas => ["iss", "aud", "nonce", "sub", "email", "email_verified"];

    [Theory]
    [MemberData(nameof(Recusas))]
    public async Task RecusaIdentidadeComDadoErradoOuFaltando(string campo)
    {
        (await IdentificarAsync(Token(d => d[campo] = campo == "email_verified" ? false : ""))).Should().BeNull();
        (await IdentificarAsync(Token(d => d.Remove(campo)))).Should().BeNull();
        if (campo is "iss" or "aud" or "nonce")
            (await IdentificarAsync(Token(d => d[campo] = "outro"))).Should().BeNull();
    }

    [Fact]
    public async Task RecusaAssinaturaDeOutraChave_EIdentidadeVencida()
    {
        (await IdentificarAsync(Token(chave: OutraChave))).Should().BeNull();
        (await IdentificarAsync(Token(vence: DateTime.UtcNow.AddMinutes(-10)))).Should().BeNull();
        (await IdentificarAsync("nao-e-um-token")).Should().BeNull();
    }

    [Fact]
    public async Task GoogleRecusandoForaDoArOuEstranho_DevolveNulo()
    {
        Func<HttpResponseMessage>[] respostas =
        [
            () => Json(new { error = "invalid_grant" }, HttpStatusCode.BadRequest),
            () => Json(new { }),
            () => new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent("<html>") },
            () => throw new HttpRequestException("fora do ar"),
            () => throw new TaskCanceledException("demorou"),
        ];

        foreach (var resposta in respostas)
            (await Criar(new GoogleFalso(resposta)).IdentificarAsync(Pedido, CancellationToken.None)).Should().BeNull();
    }

    [Fact]
    public async Task SemAChaveSecreta_FicaDesligado()
    {
        var cliente = Criar(new GoogleFalso(() => throw new InvalidOperationException("não deveria chamar")), segredo: " ");

        cliente.Configurado.Should().BeFalse();
        (await cliente.IdentificarAsync(Pedido, CancellationToken.None)).Should().BeNull();
    }
}
