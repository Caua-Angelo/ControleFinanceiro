using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Integration.Helpers;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Text;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class SessaoAposTrocaSenhaTests : IClassFixture<RecuperacaoSenhaFactory>
{
    private readonly RecuperacaoSenhaFactory _factory;

    public SessaoAposTrocaSenhaTests(RecuperacaoSenhaFactory factory)
    {
        _factory = factory;
    }

    private static async Task<HttpStatusCode> ListarCategoriasAsync(HttpClient client, string jwt)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/categorias");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", jwt);
        return (await client.SendAsync(request)).StatusCode;
    }

    [Fact]
    public async Task JwtDeAntesDaTroca_Recebe401_EJwtNovoEAceito()
    {
        var client = _factory.ClienteComIp("10.1.0.1");
        await _factory.CadastrarAsync(client, "sessao@teste.com", "senhaAntiga1");
        var jwtAntigo = await AuthHelper.ObterTokenAsync(client, "sessao@teste.com", "senhaAntiga1");
        (await ListarCategoriasAsync(client, jwtAntigo)).Should().Be(HttpStatusCode.OK);

        await client.PostAsJsonAsync("/api/auth/esqueci-senha", new { Email = "sessao@teste.com" });
        var token = await _factory.EsperarTokenAsync("sessao@teste.com", 0);
        (await client.PostAsJsonAsync("/api/auth/redefinir-senha", new { Token = token, NovaSenha = "senhaNova123" }))
            .StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await ListarCategoriasAsync(client, jwtAntigo)).Should().Be(HttpStatusCode.Unauthorized);

        var jwtNovo = await AuthHelper.ObterTokenAsync(client, "sessao@teste.com", "senhaNova123");
        (await ListarCategoriasAsync(client, jwtNovo)).Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task JwtSemVersao_EmitidoAntesDestaMudanca_ContinuaAceitoEnquantoVersaoForZero()
    {
        var client = _factory.ClienteComIp("10.1.0.2");
        await _factory.CadastrarAsync(client, "legado@teste.com", "senha1234");

        int usuarioId;
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
            usuarioId = (await db.Usuario.SingleAsync(u => u.Email == "legado@teste.com")).Id;
        }

        var config = _factory.Services.GetRequiredService<IConfiguration>();
        var credenciais = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!)), SecurityAlgorithms.HmacSha256);
        var jwtSemSv = new JwtSecurityTokenHandler().WriteToken(new JwtSecurityToken(
            issuer: config["Jwt:Issuer"],
            audience: config["Jwt:Audience"],
            claims: new[] { new Claim(ClaimTypes.NameIdentifier, usuarioId.ToString()) },
            expires: DateTime.UtcNow.AddHours(1),
            signingCredentials: credenciais));

        (await ListarCategoriasAsync(client, jwtSemSv)).Should().Be(HttpStatusCode.OK);
    }
}
