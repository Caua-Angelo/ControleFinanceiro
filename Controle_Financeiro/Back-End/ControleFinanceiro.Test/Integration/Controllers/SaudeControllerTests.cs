using System.Net;
using ControleFinanceiro.Infraestructure.Data;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class SaudeControllerTests : IClassFixture<SaudeControllerTests.FactoryQueContaOBanco>
{
    public class FactoryQueContaOBanco : CustomWebApplicationFactory
    {
        private int _usosDoBanco;

        public int UsosDoBanco => Volatile.Read(ref _usosDoBanco);

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            builder.ConfigureTestServices(services => services.AddScoped(servicos =>
            {
                Interlocked.Increment(ref _usosDoBanco);
                return new ApplicationDBContext(servicos.GetRequiredService<DbContextOptions<ApplicationDBContext>>());
            }));
        }
    }

    private readonly FactoryQueContaOBanco _factory;

    public SaudeControllerTests(FactoryQueContaOBanco factory) => _factory = factory;

    [Fact]
    public async Task Get_SemLogin_RespondeVazioESemUsarOBanco()
    {
        var client = _factory.CreateClient();
        var usosAoLigar = _factory.UsosDoBanco;

        var resposta = await client.GetAsync("/api/saude");

        resposta.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await resposta.Content.ReadAsStringAsync()).Should().BeEmpty();
        // A API confere o banco ao ligar; sem isso, o contador não estaria contando nada.
        usosAoLigar.Should().BePositive();
        _factory.UsosDoBanco.Should().Be(usosAoLigar);
    }
}
