using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class TrocaEmailMigrationTests
{
    [Fact]
    public async Task Up_LinkQueJaExistiaContinuaValendo_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.OrcamentosMigration);
        var usuario = new Usuario("Ana", new DateOnly(1999, 1, 1), "ana@teste.local", "hash");
        context.Add(usuario);
        await context.SaveChangesAsync();
        var agora = DateTime.UtcNow;
        await context.Database.ExecuteSqlAsync($"""
            INSERT INTO public."TokenConfirmacaoEmail" ("UsuarioId", "HashToken", "CriadoEm", "ExpiraEm")
            VALUES ({usuario.Id}, 'abc', {agora}, {agora.AddHours(24)})
            """);

        await migrator.MigrateAsync(PostgresMigrationFixture.TrocaEmailMigration);

        var antigo = await context.TokenConfirmacaoEmail.SingleAsync();
        antigo.NovoEmail.Should().BeNull();
        antigo.EstaValido(agora).Should().BeTrue();
        context.Add(new TokenConfirmacaoEmail(usuario.Id, "def", agora, agora.AddHours(24), "nova@teste.local"));
        await context.SaveChangesAsync();
        (await context.TokenConfirmacaoEmail.CountAsync(t => t.NovoEmail == "nova@teste.local")).Should().Be(1);

        await migrator.MigrateAsync(PostgresMigrationFixture.OrcamentosMigration);

        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.columns
            WHERE table_name = 'TokenConfirmacaoEmail' AND column_name = 'NovoEmail'
            """).SingleAsync()).Should().Be(0);
        (await context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM public."TokenConfirmacaoEmail" """).SingleAsync()).Should().Be(2);
    }
}
