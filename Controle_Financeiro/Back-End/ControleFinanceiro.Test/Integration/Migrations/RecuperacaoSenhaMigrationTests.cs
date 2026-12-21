using ControleFinanceiro.Test.Fixtures;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class RecuperacaoSenhaMigrationTests
{
    [Fact]
    public async Task Up_UsuariosExistentesFicamComVersaoZero_EDownRemoveTabelaEColuna()
    {
        var fixture = new PostgresMigrationFixture();
        await using var context = await fixture.CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.InvestmentMigration);

        var usuario = await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "recuperacao@test.local");

        await migrator.MigrateAsync(PostgresMigrationFixture.RecuperacaoSenhaMigration);

        Assert.Equal(0, await ContarAsync(context, $"SELECT \"VersaoSessao\" FROM public.\"Usuario\" WHERE \"Id\" = {usuario.Id}"));
        Assert.Equal(1, await ContarAsync(context, "SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'TokenRecuperacaoSenha'"));
        Assert.Equal(1, await ContarAsync(context, "SELECT COUNT(*) FROM pg_indexes WHERE indexname = 'IX_TokenRecuperacaoSenha_HashToken' AND indexdef LIKE 'CREATE UNIQUE%'"));

        await migrator.MigrateAsync(PostgresMigrationFixture.InvestmentMigration);

        Assert.Equal(0, await ContarAsync(context, "SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'TokenRecuperacaoSenha'"));
        Assert.Equal(0, await ContarAsync(context, "SELECT COUNT(*) FROM information_schema.columns WHERE table_name = 'Usuario' AND column_name = 'VersaoSessao'"));
        Assert.Equal(1, await ContarAsync(context, $"SELECT COUNT(*) FROM public.\"Usuario\" WHERE \"Id\" = {usuario.Id}"));
    }

    private static async Task<int> ContarAsync(DbContext context, string sql)
    {
        var connection = context.Database.GetDbConnection();
        if (connection.State != System.Data.ConnectionState.Open)
            await connection.OpenAsync();
        await using var command = connection.CreateCommand();
        command.CommandText = sql;
        return Convert.ToInt32(await command.ExecuteScalarAsync());
    }
}
