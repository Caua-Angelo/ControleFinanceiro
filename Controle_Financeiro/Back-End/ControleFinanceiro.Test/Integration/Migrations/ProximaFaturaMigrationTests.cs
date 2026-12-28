using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class ProximaFaturaMigrationTests
{
    [Fact]
    public async Task Up_ContasFicamComAOpcaoDesligada_AceitaRodarDeNovo_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.TabelasProtegidasMigration);
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");

        await migrator.MigrateAsync(PostgresMigrationFixture.ProximaFaturaMigration);
        // Entre o script e a publicação, a API anterior ainda cadastra sem a coluna nova.
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "bia@teste.local");
        context.ChangeTracker.Clear();
        (await context.Usuario.Select(u => u.MostrarProximaFatura).ToListAsync()).Should().Equal(false, false);

        // Por SQL: a coluna do lembrete de vencimento ainda não existe neste ponto.
        await context.Database.ExecuteSqlAsync($"""UPDATE public."Usuario" SET "MostrarProximaFatura" = true WHERE "Email" = 'ana@teste.local'""");
        await context.Database.ExecuteSqlRawAsync(ProximaFatura.Script());
        (await context.Usuario.CountAsync(u => u.MostrarProximaFatura)).Should().Be(1);

        await migrator.MigrateAsync(PostgresMigrationFixture.TabelasProtegidasMigration);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.columns
            WHERE table_name = 'Usuario' AND column_name = 'MostrarProximaFatura'
            """).SingleAsync()).Should().Be(0);
        (await context.Usuario.CountAsync()).Should().Be(2);
    }
}
