using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class MoedaMigrationTests
{
    [Fact]
    public async Task Up_ContasFicamSemMoeda_AceitaRodarDeNovo_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.LembreteDeVencimentoMigration);
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");

        await migrator.MigrateAsync(PostgresMigrationFixture.MoedaMigration);
        // Entre o script e a publicação, a API anterior ainda cadastra sem a coluna nova.
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "bia@teste.local");
        context.ChangeTracker.Clear();
        (await context.Usuario.Select(u => u.Moeda).ToListAsync()).Should().Equal(null, null);

        await context.Database.ExecuteSqlAsync($"""UPDATE public."Usuario" SET "Moeda" = 'USD' WHERE "Email" = 'ana@teste.local'""");
        await context.Database.ExecuteSqlRawAsync(MoedaNaConta.Script());
        (await context.Usuario.CountAsync(u => u.Moeda == "USD")).Should().Be(1);

        await migrator.MigrateAsync(PostgresMigrationFixture.LembreteDeVencimentoMigration);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.columns
            WHERE table_name = 'Usuario' AND column_name = 'Moeda'
            """).SingleAsync()).Should().Be(0);
        (await context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM public."Usuario" """).SingleAsync()).Should().Be(2);
    }
}
