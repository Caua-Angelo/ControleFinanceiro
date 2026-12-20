using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Fixtures;

public sealed class PostgresMigrationFixture
{
    public const string PreviousMigration = "20261014214234_AdicionarCategoriaCompraParcelada";
    public const string InvestmentMigration = "20261213090000_ConverterDespesasParaInvestimentos";
    public const string RequiredTestDatabase = "controle_financeiro_test";
    public const string SchemaResetConfirmation = "I_UNDERSTAND_DROP_PUBLIC_SCHEMA";

    public string? ConnectionString { get; }

    public PostgresMigrationFixture()
    {
        ConnectionString = Environment.GetEnvironmentVariable("TEST_POSTGRES_CONNECTION");
        if (string.IsNullOrWhiteSpace(ConnectionString))
            return;

        ValidateSafetyConfiguration(
            ConnectionString,
            Environment.GetEnvironmentVariable("TEST_POSTGRES_ALLOW_SCHEMA_RESET"));
    }

    public static void ValidateSafetyConfiguration(string connectionString, string? schemaResetConfirmation)
    {
        var builder = new Npgsql.NpgsqlConnectionStringBuilder(connectionString);
        if (!string.Equals(builder.Database, RequiredTestDatabase, StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException($"O fixture só pode usar o banco dedicado '{RequiredTestDatabase}'.");

        if (!string.Equals(schemaResetConfirmation, SchemaResetConfirmation, StringComparison.Ordinal))
            throw new InvalidOperationException("Defina TEST_POSTGRES_ALLOW_SCHEMA_RESET com o valor de confirmação documentado para permitir a recriação do schema de teste.");
    }

    public async Task<ApplicationDBContext> CreateContextAsync()
    {
        if (ConnectionString is null)
            throw Xunit.Sdk.SkipException.ForSkip("TEST_POSTGRES_CONNECTION não está configurada.");

        var options = new DbContextOptionsBuilder<ApplicationDBContext>()
            .UseNpgsql(ConnectionString)
            .Options;
        var context = new ApplicationDBContext(options);

        // O nome exato do banco e a confirmação explícita são validados antes de limpar o schema.
        await context.Database.ExecuteSqlRawAsync("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
        await context.GetService<IMigrator>().MigrateAsync(PreviousMigration);
        return context;
    }
}
