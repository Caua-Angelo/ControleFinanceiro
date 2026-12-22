using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class EmailUnicoMigrationTests
{
    private const string ContarIndice =
        "SELECT COUNT(*) FROM pg_indexes WHERE indexname = 'IX_Usuario_Email' AND indexdef LIKE 'CREATE UNIQUE%'";

    [Fact]
    public async Task Up_NormalizaEmailsECriaIndice_EDownRemoveOIndice()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.RecuperacaoSenhaMigration);
        await InserirAsync(context, " Ana@Teste.local ");

        await migrator.MigrateAsync(PostgresMigrationFixture.EmailUnicoMigration);

        (await ContarAsync(context, "SELECT COUNT(*) FROM public.\"Usuario\" WHERE \"Email\" = 'ana@teste.local'")).Should().Be(1);
        (await ContarAsync(context, ContarIndice)).Should().Be(1);

        await migrator.MigrateAsync(PostgresMigrationFixture.RecuperacaoSenhaMigration);

        (await ContarAsync(context, ContarIndice)).Should().Be(0);
    }

    [Fact]
    public async Task Up_ComContasRepetidas_FalhaSemMudarNada()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.RecuperacaoSenhaMigration);
        await InserirAsync(context, "ana@teste.local");
        await InserirAsync(context, "ANA@teste.local");

        var aplicar = () => migrator.MigrateAsync(PostgresMigrationFixture.EmailUnicoMigration);

        await aplicar.Should().ThrowAsync<Npgsql.PostgresException>();
        (await ContarAsync(context, "SELECT COUNT(*) FROM public.\"Usuario\" WHERE \"Email\" = 'ANA@teste.local'")).Should().Be(1);
        (await ContarAsync(context, ContarIndice)).Should().Be(0);
    }

    [Fact]
    public async Task DoisCadastrosAoMesmoTempo_CriamUmaContaSo()
    {
        var fixture = new PostgresMigrationFixture();
        await using var context = await fixture.CreateContextAsync();
        await context.GetService<IMigrator>().MigrateAsync(PostgresMigrationFixture.EmailUnicoMigration);
        await using var outroContext = new ApplicationDBContext(
            new DbContextOptionsBuilder<ApplicationDBContext>().UseNpgsql(fixture.ConnectionString).Options);
        var primeiro = new UsuarioRepository(context);
        var segundo = new UsuarioRepository(outroContext);

        // Os dois pedidos fazem a conferência antes de qualquer um gravar.
        (await primeiro.GetByEmailAsync("ana@teste.local")).Should().BeNull();
        (await segundo.GetByEmailAsync("ana@teste.local")).Should().BeNull();
        await primeiro.AddAsync(new Usuario("Ana", new DateOnly(1999, 1, 1), "ana@teste.local", "hash"));
        await segundo.AddAsync(new Usuario("Ana", new DateOnly(1999, 1, 1), "ANA@teste.local", "hash"));

        await primeiro.SaveAsync();
        var gravarSegundo = () => segundo.SaveAsync();

        await gravarSegundo.Should().ThrowAsync<InvalidOperationException>().WithMessage("E-mail já cadastrado.");
        (await ContarAsync(context, "SELECT COUNT(*) FROM public.\"Usuario\"")).Should().Be(1);
    }

    private static Task InserirAsync(DbContext context, string email) =>
        context.Database.ExecuteSqlAsync($"""
            INSERT INTO public."Usuario" ("Nome", "Email", "HashSenha", "DataNascimento")
            VALUES ('Ana', {email}, 'hash', DATE '1999-01-01')
            """);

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
