using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class DevolucaoMigrationTests
{
    [Fact]
    public async Task Up_LancamentosFicamSemDevolucao_AceitaRodarDeNovo_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.QuantidadeMigration);
        var usuario = await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");
        await InserirDespesaLegadaAsync(context, usuario.Id, "Renner");

        await migrator.MigrateAsync(PostgresMigrationFixture.DevolucaoMigration);
        // Entre o script e a publicação, a API anterior ainda lança sem a coluna nova.
        await InserirDespesaLegadaAsync(context, usuario.Id, "Uber");
        context.ChangeTracker.Clear();
        (await context.Transacao.Select(t => t.Devolucao).ToListAsync()).Should().HaveCount(2).And.OnlyContain(devolucao => !devolucao);

        await context.Database.ExecuteSqlAsync($"""UPDATE public."Transacao" SET "Devolucao" = true WHERE "Descricao" = 'Renner'""");
        await context.Database.ExecuteSqlRawAsync(DevolucaoNasTransacoes.Script());
        (await context.Transacao.Where(t => t.Descricao == "Renner").Select(t => t.Devolucao).SingleAsync()).Should().BeTrue();

        await migrator.MigrateAsync(PostgresMigrationFixture.QuantidadeMigration);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.columns
            WHERE table_name = 'Transacao' AND column_name = 'Devolucao'
            """).SingleAsync()).Should().Be(0);
        (await context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM public."Transacao" """).SingleAsync()).Should().Be(2);
    }

    /// <summary>Despesa com as colunas de antes da devolução, gravada direto no banco.</summary>
    private static async Task InserirDespesaLegadaAsync(Microsoft.EntityFrameworkCore.DbContext context, int usuarioId, string descricao)
    {
        var categoria = (await context.Database.SqlQuery<int>($"""
            SELECT "Id" AS "Value" FROM public."Categoria" WHERE "Descricao" = 'Roupas e acessórios' LIMIT 1
            """).ToListAsync()).Single();
        await context.Database.ExecuteSqlAsync($"""
            INSERT INTO public."Transacao" ("Descricao", "Valor", "Tipo", "CategoriaId", "UsuarioId", "Data")
            VALUES ({descricao}, 120, 2, {categoria}, {usuarioId}, DATE '2026-12-10')
            """);
    }
}
