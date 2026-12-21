using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Infraestructure.Data;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Test.Integration.Repositories
{
    public class TokenRecuperacaoSenhaRepositoryTests
    {
        private static readonly DateTime Agora = new(2026, 12, 21, 10, 0, 0, DateTimeKind.Utc);

        private static async Task<(ApplicationDBContext, TokenRecuperacaoSenhaRepository, Usuario)> CriarAsync()
        {
            var options = new DbContextOptionsBuilder<ApplicationDBContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;
            var context = new ApplicationDBContext(options);
            var usuario = new Usuario("Usuario Teste", new DateOnly(1990, 1, 1), "token@test.local", "hash");
            context.Usuario.Add(usuario);
            await context.SaveChangesAsync();
            return (context, new TokenRecuperacaoSenhaRepository(context), usuario);
        }

        [Fact]
        public async Task GetByHashAsync_DeveAcharPeloHashComUsuario()
        {
            var (context, repo, usuario) = await CriarAsync();
            await repo.AddAsync(new TokenRecuperacaoSenha(usuario.Id, "abc", Agora, Agora.AddMinutes(30)));
            await repo.SaveAsync();

            var token = await repo.GetByHashAsync("abc");

            token.Should().NotBeNull();
            token!.Usuario.Email.Should().Be("token@test.local");
            (await repo.GetByHashAsync("outro")).Should().BeNull();
            await context.DisposeAsync();
        }

        [Fact]
        public async Task ContarDesdeAsync_ContaSoOsPedidosDaJanela()
        {
            var (context, repo, usuario) = await CriarAsync();
            await repo.AddAsync(new TokenRecuperacaoSenha(usuario.Id, "a", Agora.AddHours(-2), Agora.AddHours(-2).AddMinutes(30)));
            await repo.AddAsync(new TokenRecuperacaoSenha(usuario.Id, "b", Agora.AddMinutes(-30), Agora));
            await repo.AddAsync(new TokenRecuperacaoSenha(usuario.Id, "c", Agora.AddMinutes(-5), Agora.AddMinutes(25)));
            await repo.SaveAsync();

            (await repo.ContarDesdeAsync(usuario.Id, Agora.AddHours(-1))).Should().Be(2);
            await context.DisposeAsync();
        }

        [Fact]
        public async Task InvalidarAbertosAsync_MarcaComoUsadosOsTokensAindaValidos()
        {
            var (context, repo, usuario) = await CriarAsync();
            await repo.AddAsync(new TokenRecuperacaoSenha(usuario.Id, "a", Agora.AddMinutes(-10), Agora.AddMinutes(20)));
            await repo.AddAsync(new TokenRecuperacaoSenha(usuario.Id, "b", Agora.AddMinutes(-5), Agora.AddMinutes(25)));
            await repo.SaveAsync();

            await repo.InvalidarAbertosAsync(usuario.Id, Agora);
            await repo.SaveAsync();

            (await context.TokenRecuperacaoSenha.CountAsync(t => t.UsadoEm == null)).Should().Be(0);
            await context.DisposeAsync();
        }
    }
}
