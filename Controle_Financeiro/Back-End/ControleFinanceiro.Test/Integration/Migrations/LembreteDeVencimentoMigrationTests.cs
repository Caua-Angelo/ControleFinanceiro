using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class LembreteDeVencimentoMigrationTests
{
    private static readonly DateOnly Janeiro = new(2027, 1, 1);

    [Fact]
    public async Task Up_LigaParaTodos_UmLembretePorFatura_AceitaRodarDeNovo_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.PagamentoDeFaturaMigration);
        var ana = await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");
        var cartaoId = await PostgresMigrationFixture.InserirCartaoLegadoAsync(context, ana.Id);

        await migrator.MigrateAsync(PostgresMigrationFixture.LembreteDeVencimentoMigration);
        // Entre o script e a publicação, a API anterior ainda cadastra conta sem a coluna nova.
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "bia@teste.local");
        context.ChangeTracker.Clear();
        (await context.Usuario.Select(u => u.LembreteVencimento).ToListAsync()).Should().Equal(true, true);

        context.LembreteEnviado.Add(new LembreteEnviado(ana.Id, cartaoId, Janeiro, DateTime.UtcNow));
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();

        // A mesma fatura não ganha um segundo lembrete, nem vindo de outra cópia da API.
        context.LembreteEnviado.Add(new LembreteEnviado(ana.Id, cartaoId, Janeiro.AddDays(14), DateTime.UtcNow));
        var repetido = () => context.SaveChangesAsync();
        await repetido.Should().ThrowAsync<DbUpdateException>();
        context.ChangeTracker.Clear();

        await context.Database.ExecuteSqlRawAsync(LembreteDeVencimento.Script());
        (await context.LembreteEnviado.CountAsync()).Should().Be(1);
        (await context.Database.SqlQuery<bool>($"""
            SELECT relrowsecurity AS "Value" FROM pg_class WHERE relname = 'LembreteEnviado'
            """).SingleAsync()).Should().BeTrue();

        // Excluir o cartão leva os lembretes dele.
        await context.Database.ExecuteSqlAsync($"""DELETE FROM public."Cartao" WHERE "Id" = {cartaoId}""");
        (await context.LembreteEnviado.CountAsync()).Should().Be(0);

        await migrator.MigrateAsync(PostgresMigrationFixture.PagamentoDeFaturaMigration);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.columns
            WHERE (table_name = 'Usuario' AND column_name = 'LembreteVencimento') OR table_name = 'LembreteEnviado'
            """).SingleAsync()).Should().Be(0);
        (await context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM public."Usuario" """).SingleAsync()).Should().Be(2);
    }
}
