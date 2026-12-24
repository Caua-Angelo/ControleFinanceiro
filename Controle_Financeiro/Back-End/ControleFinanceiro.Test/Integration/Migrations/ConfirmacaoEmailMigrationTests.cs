using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class ConfirmacaoEmailMigrationTests
{
    private const string ContarTabela =
        "SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'TokenConfirmacaoEmail'";
    private const string ContarColunas =
        "SELECT COUNT(*) FROM information_schema.columns WHERE table_name = 'Usuario' AND column_name IN ('EmailConfirmadoEm', 'CriadoEm')";

    [Fact]
    public async Task Up_ContasExistentesFicamSemConfirmacaoENaoSaoApagadas_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.EmailUnicoMigration);
        var antiga = await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "antiga@test.local");
        await ExecutarAsync(context, $"""
            INSERT INTO public."Categoria" ("Descricao", "Finalidade", "UsuarioId") VALUES ('Casa', 1, {antiga.Id})
            """);

        await migrator.MigrateAsync(PostgresMigrationFixture.ConfirmacaoEmailMigration);

        (await ContarAsync(context, """
            SELECT COUNT(*) FROM public."Usuario" WHERE "EmailConfirmadoEm" IS NULL AND "CriadoEm" IS NULL
            """)).Should().Be(1);
        (await ContarAsync(context, ContarTabela)).Should().Be(1);

        // A limpeza roda no banco real: apaga a conta nova abandonada, com o token dela, e poupa a antiga.
        var agora = DateTime.UtcNow;
        var nova = new Usuario("Conta Nova", new DateOnly(1990, 1, 1), "nova@test.local", "hash");
        nova.RegistrarCriacao(agora.AddDays(-8));
        context.Usuario.Add(nova);
        await context.SaveChangesAsync();
        // Por SQL: neste ponto das migrations a tabela ainda não tem as colunas mais novas do modelo.
        await context.Database.ExecuteSqlAsync($"""
            INSERT INTO public."TokenConfirmacaoEmail" ("UsuarioId", "HashToken", "CriadoEm", "ExpiraEm")
            VALUES ({nova.Id}, 'abc', {agora.AddDays(-8)}, {agora.AddDays(-7)})
            """);
        context.ChangeTracker.Clear();

        (await new TokenConfirmacaoEmailRepository(context).ApagarContasAbandonadasAsync(agora.AddDays(-7))).Should().Be(1);
        (await context.TokenConfirmacaoEmail.CountAsync()).Should().Be(0);

        await migrator.MigrateAsync(PostgresMigrationFixture.EmailUnicoMigration);

        (await ContarAsync(context, ContarTabela)).Should().Be(0);
        (await ContarAsync(context, ContarColunas)).Should().Be(0);
        (await ContarAsync(context, "SELECT COUNT(*) FROM public.\"Usuario\" WHERE \"Email\" = 'antiga@test.local'")).Should().Be(1);
        (await ContarAsync(context, "SELECT COUNT(*) FROM public.\"Categoria\"")).Should().Be(1);
    }

    private static async Task<int> ContarAsync(DbContext context, string sql) =>
        Convert.ToInt32(await ExecutarAsync(context, sql));

    private static async Task<object?> ExecutarAsync(DbContext context, string sql)
    {
        var connection = context.Database.GetDbConnection();
        if (connection.State != System.Data.ConnectionState.Open)
            await connection.OpenAsync();
        await using var command = connection.CreateCommand();
        command.CommandText = sql;
        return await command.ExecuteScalarAsync();
    }
}
