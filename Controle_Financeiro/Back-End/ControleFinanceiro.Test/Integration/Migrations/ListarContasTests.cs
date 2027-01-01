using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Test.Integration.Migrations;

/// <summary>No Postgres de verdade: a ordem das datas vazias e a contagem dependem do banco.</summary>
[Collection(PostgresMigrationCollection.Nome)]
public sealed class ListarContasTests
{
    [Fact]
    public async Task OrdenaEContaNoBanco()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        await context.Database.MigrateAsync();
        var semData = new Usuario("Sem Data", null, "sem-data@lista.local", "hash");
        var velha = new Usuario("Velha", null, "velha@lista.local", "hash");
        velha.RegistrarCriacao(new DateTime(2026, 12, 24, 0, 0, 0, DateTimeKind.Utc));
        var nova = Usuario.PeloGoogle("Nova", "nova@lista.local", "google-1");
        nova.RegistrarCriacao(new DateTime(2027, 1, 1, 0, 0, 0, DateTimeKind.Utc));
        nova.ConfirmarEmail(DateTime.UtcNow);
        var categoria = await context.Categoria.FirstAsync(c => c.Finalidade == FinalidadeCategoria.Despesa);
        context.AddRange(semData, velha, nova,
            new Transacao("Mercado", 50, TipoTransacao.Despesa, categoria, velha, new DateOnly(2026, 12, 25)));
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();

        var contas = (await new UsuarioRepository(context).ListarContasAsync())
            .Where(c => c.Email.EndsWith("@lista.local")).ToList();

        contas.Select(c => c.Nome).Should().Equal("Nova", "Velha", "Sem Data");
        contas.Select(c => c.Lancamentos).Should().Equal(0, 1, 0);
        contas.Select(c => c.TemSenha).Should().Equal(false, true, true);
        contas.Select(c => c.EntraComGoogle).Should().Equal(true, false, false);
        contas.Select(c => c.EmailConfirmado).Should().Equal(true, false, false);
        context.ChangeTracker.Entries().Should().BeEmpty();
    }
}
