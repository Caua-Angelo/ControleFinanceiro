using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class QuantidadeMigrationTests
{
    [Fact]
    public async Task Up_LancamentosFicamSemQuantidade_AceitaRodarDeNovo_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.MoedaMigration);
        var usuario = await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");
        await InserirTransacaoLegadaAsync(context, usuario.Id, "PETR4");

        await migrator.MigrateAsync(PostgresMigrationFixture.QuantidadeMigration);
        // Entre o script e a publicação, a API anterior ainda lança sem a coluna nova.
        await InserirTransacaoLegadaAsync(context, usuario.Id, "VALE3");
        context.ChangeTracker.Clear();
        (await context.Transacao.Select(t => t.Quantidade).ToListAsync()).Should().HaveCount(2).And.OnlyContain(quantidade => quantidade == null);

        await context.Database.ExecuteSqlAsync($"""UPDATE public."Transacao" SET "Quantidade" = 0.12345678 WHERE "Descricao" = 'PETR4'""");
        await context.Database.ExecuteSqlRawAsync(QuantidadeNosInvestimentos.Script());
        (await context.Transacao.Where(t => t.Descricao == "PETR4").Select(t => t.Quantidade).SingleAsync()).Should().Be(0.12345678m);

        await migrator.MigrateAsync(PostgresMigrationFixture.MoedaMigration);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.columns
            WHERE table_name = 'Transacao' AND column_name = 'Quantidade'
            """).SingleAsync()).Should().Be(0);
        (await context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM public."Transacao" """).SingleAsync()).Should().Be(2);
    }

    /// <summary>Investimento com as colunas de antes da quantidade, gravado direto no banco.</summary>
    private static async Task InserirTransacaoLegadaAsync(Microsoft.EntityFrameworkCore.DbContext context, int usuarioId, string descricao)
    {
        var categoria = (await context.Database.SqlQuery<int>($"""
            SELECT "Id" AS "Value" FROM public."Categoria" WHERE "Descricao" = 'Ações e fundos' LIMIT 1
            """).ToListAsync()).Single();
        await context.Database.ExecuteSqlAsync($"""
            INSERT INTO public."Transacao" ("Descricao", "Valor", "Tipo", "CategoriaId", "UsuarioId", "Data")
            VALUES ({descricao}, 200, 3, {categoria}, {usuarioId}, DATE '2026-12-10')
            """);
    }
}
