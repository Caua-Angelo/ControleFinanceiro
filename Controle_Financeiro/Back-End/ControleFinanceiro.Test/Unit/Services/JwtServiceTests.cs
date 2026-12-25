using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Services;
using FluentAssertions;
using Microsoft.Extensions.Configuration;
using System.IdentityModel.Tokens.Jwt;

namespace ControleFinanceiro.Test.Unit.Services;

public class JwtServiceTests
{
    [Theory]
    [InlineData(false, 2)]
    [InlineData(true, 30)]
    public void GenerateToken_VenceNoPrazoEscolhidoNaEntrada(bool manterConectado, int dias)
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?> { ["Jwt:Key"] = "test-key-123456789012345678901234" })
            .Build();
        var usuario = new Usuario("Ana", new DateOnly(1996, 1, 1), "ana@teste.com", "hash");

        var token = new JwtService(config).GenerateToken(usuario, manterConectado);

        new JwtSecurityTokenHandler().ReadJwtToken(token).ValidTo
            .Should().BeCloseTo(DateTime.UtcNow.AddDays(dias), TimeSpan.FromMinutes(1));
    }
}
