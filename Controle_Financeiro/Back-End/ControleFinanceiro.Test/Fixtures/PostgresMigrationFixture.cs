using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Fixtures;

/// <summary>
/// Os testes de migration recriam o schema do mesmo banco; rodam um de cada vez.
/// </summary>
[CollectionDefinition(Nome, DisableParallelization = true)]
public sealed class PostgresMigrationCollection
{
    public const string Nome = "Migrations no Postgres";
}

public sealed class PostgresMigrationFixture
{
    public const string PreviousMigration = "20261014214234_AdicionarCategoriaCompraParcelada";
    public const string InvestmentMigration = "20261213090000_ConverterDespesasParaInvestimentos";
    public const string RecuperacaoSenhaMigration = "20261221085538_AdicionaRecuperacaoSenha";
    public const string EmailUnicoMigration = "20261222234113_IndiceUnicoEmailUsuario";
    public const string ConfirmacaoEmailMigration = "20261223211159_AdicionaConfirmacaoEmail";
    public const string RecorrenciasMigration = "20261223225616_AdicionaRecorrencias";
    public const string OrcamentosMigration = "20261223233438_AdicionaOrcamentos";
    public const string TrocaEmailMigration = "20261224000527_AdicionaTrocaEmail";
    public const string MetasMigration = "20261224001700_AdicionaMetas";
    public const string ImportacaoMigration = "20261224010651_AdicionaImportacaoExtrato";
    public const string CategoriasFixasMigration = "20261224121500_CategoriasFixas";
    public const string LimitesEmPercentualMigration = "20261225103000_LimitesEmPercentual";
    public const string MetasPelaSobraMigration = "20261225130000_MetasPelaSobra";
    public const string TemaMigration = "20261226130000_TemaNaConta";
    public const string TabelasProtegidasMigration = "20261226180000_TabelasProtegidas";
    public const string ProximaFaturaMigration = "20261226213000_ProximaFatura";
    public const string NascimentoOpcionalMigration = "20261227190000_NascimentoOpcional";
    public const string PagamentoDeFaturaMigration = "20261228180000_PagamentoDeFatura";
    public const string LembreteDeVencimentoMigration = "20261228220000_LembreteDeVencimento";
    public const string MoedaMigration = "20261229130000_MoedaNaConta";
    public const string QuantidadeMigration = "20261229150000_QuantidadeNosInvestimentos";
    public const string DevolucaoMigration = "20261229200000_DevolucaoNasTransacoes";
    public const string LoginGoogleMigration = "20270101140000_LoginGoogle";
    public const string AdministrarContasMigration = "20270101180000_AdministrarContas";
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

    /// <summary>
    /// Insere um usuário por SQL, só com as colunas que existiam antes das migrations novas,
    /// e devolve a entidade anexada ao contexto (sem nova inserção) para montar os outros dados.
    /// </summary>
    public static async Task<Usuario> InserirUsuarioLegadoAsync(ApplicationDBContext context, string email)
    {
        var connection = context.Database.GetDbConnection();
        if (connection.State != System.Data.ConnectionState.Open)
            await connection.OpenAsync();

        await using var command = connection.CreateCommand();
        command.CommandText = """
            INSERT INTO public."Usuario" ("Nome", "Email", "HashSenha", "DataNascimento")
            VALUES ('Usuario Teste', @email, 'hash', DATE '1990-01-01')
            RETURNING "Id";
            """;
        command.Parameters.Add(new Npgsql.NpgsqlParameter("email", email));
        var id = Convert.ToInt32(await command.ExecuteScalarAsync());

        var usuario = new Usuario("Usuario Teste", new DateOnly(1990, 1, 1), email, "hash");
        typeof(Usuario).GetProperty(nameof(Usuario.Id))!.SetValue(usuario, id);
        context.Attach(usuario);
        return usuario;
    }

    /// <summary>Cartão com as colunas de antes do limite, gravado direto no banco.</summary>
    public static async Task<int> InserirCartaoLegadoAsync(ApplicationDBContext context, int usuarioId) =>
        (await context.Database.SqlQuery<int>($"""
            INSERT INTO public."Cartao" ("Nome", "Imagem", "DiaFechamento", "DiaVencimento", "UsuarioId")
            VALUES ('Nubank', 'cartao-roxo', 3, 10, {usuarioId}) RETURNING "Id" AS "Value"
            """).ToListAsync()).Single();
}
