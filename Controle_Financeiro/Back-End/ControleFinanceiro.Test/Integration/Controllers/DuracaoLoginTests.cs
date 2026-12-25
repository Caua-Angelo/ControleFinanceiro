using ControleFinanceiro.Test.Integration.Helpers;
using FluentAssertions;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class DuracaoLoginTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public DuracaoLoginTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task LoginDentroDoPrazoEAceito_ELoginVencidoRecebe401()
    {
        var client = _factory.CreateClient();
        await client.PostAsJsonAsync("/api/auth/register",
            new { Nome = "Ana", DataNascimento = "1996-01-01", Email = "prazo@teste.com", Senha = "senha1234" });
        var token = await AuthHelper.ObterTokenAsync(client, "prazo@teste.com", "senha1234");
        var agora = DateTime.UtcNow;

        // A API tolera 5 minutos de diferença de relógio, então o vencido passa disso.
        (await ListarCategoriasAsync(client, ComVencimento(token, agora.AddHours(1)))).Should().Be(HttpStatusCode.OK);
        (await ListarCategoriasAsync(client, ComVencimento(token, agora.AddMinutes(-10)))).Should().Be(HttpStatusCode.Unauthorized);
    }

    [Theory]
    [InlineData("""{"email":"PRAZO","senha":"senha1234","manterConectado":true}""", 30)]
    [InlineData("""{"email":"PRAZO","senha":"senha1234","manterConectado":false}""", 2)]
    [InlineData("""{"email":"PRAZO","senha":"senha1234"}""", 2)]
    public async Task LoginValeOPrazoDaOpcaoManterConectado(string corpo, int dias)
    {
        var client = _factory.CreateClient();
        var email = $"{Guid.NewGuid():N}@teste.com";
        await client.PostAsJsonAsync("/api/auth/register",
            new { Nome = "Ana", DataNascimento = "1996-01-01", Email = email, Senha = "senha1234" });

        var resposta = await client.PostAsync("/api/auth/login",
            new StringContent(corpo.Replace("PRAZO", email), Encoding.UTF8, "application/json"));

        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        var token = (await resposta.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>()).GetProperty("token").GetString()!;
        new JwtSecurityTokenHandler().ReadJwtToken(token).ValidTo
            .Should().BeCloseTo(DateTime.UtcNow.AddDays(dias), TimeSpan.FromMinutes(1));
        (await ListarCategoriasAsync(client, token)).Should().Be(HttpStatusCode.OK);
    }

    private static async Task<HttpStatusCode> ListarCategoriasAsync(HttpClient client, string jwt)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/categorias");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", jwt);
        return (await client.SendAsync(request)).StatusCode;
    }

    /// <summary>O mesmo login, assinado de novo com outro vencimento.</summary>
    private string ComVencimento(string jwt, DateTime vencimento)
    {
        var config = _factory.Services.GetRequiredService<IConfiguration>();
        var original = new JwtSecurityTokenHandler().ReadJwtToken(jwt);
        var chave = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!));

        return new JwtSecurityTokenHandler().WriteToken(new JwtSecurityToken(
            issuer: original.Issuer,
            audience: config["Jwt:Audience"],
            claims: original.Claims.Where(c => c.Type is not ("exp" or "iss" or "aud")),
            expires: vencimento,
            signingCredentials: new SigningCredentials(chave, SecurityAlgorithms.HmacSha256)));
    }
}
