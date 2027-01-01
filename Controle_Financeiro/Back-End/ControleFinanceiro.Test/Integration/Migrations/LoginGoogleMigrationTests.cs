using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class LoginGoogleMigrationTests
{
    [Fact]
    public async Task Up_MantemAsSenhas_AceitaRodarDeNovo_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.QuantidadeMigration);
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");

        await migrator.MigrateAsync(PostgresMigrationFixture.LoginGoogleMigration);
        // Entre o script e a publicação, a API anterior ainda cadastra sem a coluna nova.
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "bia@teste.local");
        context.ChangeTracker.Clear();
        (await context.Usuario.Select(u => new { u.HashSenha, u.GoogleId }).ToListAsync())
            .Should().AllBeEquivalentTo(new { HashSenha = "hash", GoogleId = (string?)null });

        // Conta sem senha, e um identificador do Google por conta.
        await context.Database.ExecuteSqlAsync($"""UPDATE public."Usuario" SET "GoogleId" = '1', "HashSenha" = NULL WHERE "Email" = 'ana@teste.local'""");
        await context.Invoking(c => c.Database.ExecuteSqlAsync($"""UPDATE public."Usuario" SET "GoogleId" = '1' WHERE "Email" = 'bia@teste.local'"""))
            .Should().ThrowAsync<PostgresException>().Where(e => e.ConstraintName == "IX_Usuario_GoogleId");

        await context.Database.ExecuteSqlRawAsync(LoginGoogle.Script());
        (await context.Usuario.CountAsync(u => u.GoogleId == "1" && u.HashSenha == null)).Should().Be(1);

        await migrator.MigrateAsync(PostgresMigrationFixture.QuantidadeMigration);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.columns
            WHERE table_name = 'Usuario' AND (column_name = 'GoogleId' OR (column_name = 'HashSenha' AND is_nullable = 'YES'))
            """).SingleAsync()).Should().Be(0);
        (await context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM public."Usuario" """).SingleAsync()).Should().Be(2);
    }
}
