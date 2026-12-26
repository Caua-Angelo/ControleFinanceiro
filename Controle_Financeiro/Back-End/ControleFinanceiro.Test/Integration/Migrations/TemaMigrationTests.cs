using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class TemaMigrationTests
{
    [Fact]
    public async Task Up_ContasFicamSemTema_AceitaRodarDeNovo_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.MetasPelaSobraMigration);
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");

        await migrator.MigrateAsync(PostgresMigrationFixture.TemaMigration);
        // Entre o script e a publicação, a API anterior ainda cadastra sem a coluna nova.
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "bia@teste.local");
        context.ChangeTracker.Clear();
        (await context.Usuario.Select(u => u.Tema).ToListAsync()).Should().Equal(null, null);

        (await context.Usuario.SingleAsync(u => u.Email == "ana@teste.local")).DefinirTema("escuro");
        await context.SaveChangesAsync();
        await context.Database.ExecuteSqlRawAsync(TemaNaConta.Script());
        (await context.Usuario.CountAsync(u => u.Tema == "escuro")).Should().Be(1);

        await migrator.MigrateAsync(PostgresMigrationFixture.MetasPelaSobraMigration);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.columns
            WHERE table_name = 'Usuario' AND column_name = 'Tema'
            """).SingleAsync()).Should().Be(0);
        (await context.Usuario.CountAsync()).Should().Be(2);
    }
}
