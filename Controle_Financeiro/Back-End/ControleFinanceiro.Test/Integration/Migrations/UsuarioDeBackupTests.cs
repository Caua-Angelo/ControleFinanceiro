using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace ControleFinanceiro.Test.Integration.Migrations;

/// <summary>Scripts/UsuarioDeBackup.sql: o usuário que a rotina de backup usa para copiar o banco.</summary>
[Collection(PostgresMigrationCollection.Nome)]
public sealed class UsuarioDeBackupTests
{
    private const string Senha = "SenhaDeTeste1234567890";
    private static readonly string Script = File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "UsuarioDeBackup.sql"));

    [Fact]
    public async Task LeTabelaProtegidaETabelaNova_EAceitaRodarDeNovo()
    {
        await using var context = await BancoComUsuarioAsync();
        await RodarAsync(context, Senha);
        await RodarAsync(context, Senha);
        await context.Database.ExecuteSqlRawAsync("""CREATE TABLE public."Nova" ("Id" serial PRIMARY KEY)""");

        await using var leitor = await EntrarAsync();

        (await ExecutarAsync(leitor, """SELECT COUNT(*) FROM public."Usuario" """)).Should().Be(1L);
        (await ExecutarAsync(leitor, """SELECT COUNT(*) FROM public."Nova" """)).Should().Be(0L);
        (await ExecutarAsync(leitor, """SELECT last_value FROM public."Nova_Id_seq" """)).Should().Be(1L);
    }

    [Theory]
    [InlineData("""DELETE FROM public."Usuario" """)]
    [InlineData("""UPDATE public."Usuario" SET "Nome" = 'x' """)]
    [InlineData("""TRUNCATE public."Usuario" CASCADE""")]
    [InlineData("""DROP TABLE public."Usuario" CASCADE""")]
    public async Task NaoAlteraNemApaga_MesmoPedindoParaEscrever(string comando)
    {
        await using var context = await BancoComUsuarioAsync();
        await RodarAsync(context, Senha);
        await using var leitor = await EntrarAsync();
        await ExecutarAsync(leitor, "SET default_transaction_read_only = off");

        var escrever = () => ExecutarAsync(leitor, comando);

        (await escrever.Should().ThrowAsync<PostgresException>()).Which.SqlState.Should().Be(PostgresErrorCodes.InsufficientPrivilege);
        (await context.Usuario.CountAsync()).Should().Be(1);
    }

    [Theory]
    [InlineData("TROQUE_AQUI")]
    [InlineData("Curta123")]
    [InlineData("com-tracos-e-arroba@1234567")]
    public async Task SenhaNaoTrocadaOuFraca_NaoCriaNada(string senha)
    {
        await using var context = await BancoComUsuarioAsync();
        await context.Database.ExecuteSqlRawAsync("""
            DO $$ BEGIN
              IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'backup_octapod') THEN
                DROP OWNED BY backup_octapod;
                DROP ROLE backup_octapod;
              END IF;
            END $$;
            """);

        var rodar = () => RodarAsync(context, senha);

        (await rodar.Should().ThrowAsync<PostgresException>()).Which.MessageText.Should().Contain("Nada foi alterado");
        (await context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM pg_roles WHERE rolname = 'backup_octapod'""").SingleAsync())
            .Should().Be(0);
    }

    private static async Task<ApplicationDBContext> BancoComUsuarioAsync()
    {
        var context = await new PostgresMigrationFixture().CreateContextAsync();
        await context.Database.MigrateAsync();
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");
        return context;
    }

    private static Task RodarAsync(ApplicationDBContext context, string senha) =>
        context.Database.ExecuteSqlRawAsync(Script.Replace("TROQUE_AQUI", senha));

    private static async Task<NpgsqlConnection> EntrarAsync()
    {
        var endereco = new NpgsqlConnectionStringBuilder(new PostgresMigrationFixture().ConnectionString)
        {
            Username = "backup_octapod",
            Password = Senha,
            Pooling = false,
        };
        var conexao = new NpgsqlConnection(endereco.ConnectionString);
        await conexao.OpenAsync();
        return conexao;
    }

    private static async Task<object?> ExecutarAsync(NpgsqlConnection conexao, string sql)
    {
        await using var comando = new NpgsqlCommand(sql, conexao);
        return await comando.ExecuteScalarAsync();
    }
}
