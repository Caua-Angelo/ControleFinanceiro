using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class MetasMigrationTests
{
    [Fact]
    public async Task Up_MantemAsContas_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.TrocaEmailMigration);
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");

        await migrator.MigrateAsync(PostgresMigrationFixture.MetasMigration);
        (await context.Usuario.CountAsync()).Should().Be(1);
        (await context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM public."Meta" """).SingleAsync()).Should().Be(0);

        await migrator.MigrateAsync(PostgresMigrationFixture.TrocaEmailMigration);
        (await context.Usuario.CountAsync()).Should().Be(1);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.tables WHERE table_name = 'Meta'
            """).SingleAsync()).Should().Be(0);
    }

    [Fact]
    public async Task PelaSobra_MantemAsMetas_ContaDesteMes_EAceitaRodarDeNovo()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.LimitesEmPercentualMigration);
        var usuario = await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");
        await InserirMetaAntigaAsync(context, usuario.Id, "Viagem");
        await InserirMetaAntigaAsync(context, usuario.Id, "Reserva");

        await migrator.MigrateAsync(PostgresMigrationFixture.MetasPelaSobraMigration);
        // Entre o script e a publicação, a API anterior ainda grava sem as colunas novas.
        await InserirMetaAntigaAsync(context, usuario.Id, "Carro");

        var hoje = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(-3));
        var metas = await new MetaRepository(context).ListarAsync(usuario.Id);
        metas.Select(m => m.Nome).Should().Equal("Viagem", "Reserva", "Carro");
        metas.Should().OnlyContain(m => m.Guardado == 700m && m.Desde == new DateOnly(hoje.Year, hoje.Month, 1));

        metas[2].DefinirOrdem(-1);
        await context.SaveChangesAsync();
        await context.Database.ExecuteSqlRawAsync(MetasPelaSobra.Script());
        (await new MetaRepository(context).ListarAsync(usuario.Id))[0].Nome.Should().Be("Carro");

        await migrator.MigrateAsync(PostgresMigrationFixture.LimitesEmPercentualMigration);
        (await context.Database.SqlQuery<decimal>($"""
            SELECT SUM("Guardado") AS "Value" FROM public."Meta"
            """).SingleAsync()).Should().Be(2100m);
    }

    private static Task InserirMetaAntigaAsync(ApplicationDBContext context, int usuarioId, string nome) =>
        context.Database.ExecuteSqlAsync($"""
            INSERT INTO public."Meta" ("UsuarioId", "Nome", "Valor", "Guardado") VALUES ({usuarioId}, {nome}, 2000, 700)
            """);
}
