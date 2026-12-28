using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class PagamentoDeFaturaMigrationTests
{
    private static readonly DateOnly Hoje = new(2026, 12, 28);

    [Fact]
    public async Task Up_CartoesFicamSemLimite_GuardaPagamentos_AceitaRodarDeNovo_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.NascimentoOpcionalMigration);
        var ana = await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");
        var cartaoId = await PostgresMigrationFixture.InserirCartaoLegadoAsync(context, ana.Id);

        await migrator.MigrateAsync(PostgresMigrationFixture.PagamentoDeFaturaMigration);
        // Entre o script e a publicação, a API anterior ainda cadastra cartão sem o limite.
        await PostgresMigrationFixture.InserirCartaoLegadoAsync(context, ana.Id);
        context.ChangeTracker.Clear();
        (await context.Cartao.Select(c => c.Limite).ToListAsync()).Should().HaveCount(2).And.OnlyContain(limite => limite == null);

        context.PagamentoFatura.Add(new PagamentoFatura(ana.Id, cartaoId, new DateOnly(2027, 1, 15), 1500, Hoje, Hoje));
        await context.SaveChangesAsync();
        await context.Database.ExecuteSqlRawAsync(PagamentoDeFatura.Script());
        context.ChangeTracker.Clear();
        var pagamento = await context.PagamentoFatura.SingleAsync();
        pagamento.Mes.Should().Be(new DateOnly(2027, 1, 1));
        pagamento.Valor.Should().Be(1500);

        // Excluir o cartão leva os pagamentos dele.
        await context.Database.ExecuteSqlAsync($"""DELETE FROM public."Cartao" WHERE "Id" = {cartaoId}""");
        (await context.PagamentoFatura.CountAsync()).Should().Be(0);

        await migrator.MigrateAsync(PostgresMigrationFixture.NascimentoOpcionalMigration);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.columns
            WHERE (table_name = 'Cartao' AND column_name = 'Limite') OR table_name = 'PagamentoFatura'
            """).SingleAsync()).Should().Be(0);
        (await context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM public."Cartao" """).SingleAsync()).Should().Be(1);
    }
}
