using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class TabelasProtegidasMigrationTests
{
    /// <summary>
    /// Falhou depois de criar uma tabela? Ligue a proteção na migration e no script do Supabase:
    /// ALTER TABLE public."Nome" ENABLE ROW LEVEL SECURITY;
    /// </summary>
    [Fact]
    public async Task DepoisDeTodasAsMigrations_NenhumaTabelaFicaAberta()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        await context.Database.MigrateAsync();

        (await TabelasAbertasAsync(context)).Should().BeEmpty();
    }

    [Fact]
    public async Task Up_FechaOAcessoPublico_SemMudarAApi_EAceitaRodarDeNovo()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.TemaMigration);
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");
        await CriarPapelAsync(context, "acesso_publico_teste");
        await context.Database.ExecuteSqlRawAsync("""
            GRANT USAGE ON SCHEMA public TO acesso_publico_teste;
            GRANT ALL ON ALL TABLES IN SCHEMA public TO acesso_publico_teste;
            """);
        (await ComoPublicoAsync(context, """SELECT COUNT(*)::int FROM public."Usuario" """)).Should().Be(1);

        await migrator.MigrateAsync(PostgresMigrationFixture.TabelasProtegidasMigration);
        await context.Database.ExecuteSqlRawAsync(TabelasProtegidas.Script());

        (await ComoPublicoAsync(context, """SELECT COUNT(*)::int FROM public."Usuario" """)).Should().Be(0);
        (await ComoPublicoAsync(context, """
            WITH apagadas AS (DELETE FROM public."Usuario" RETURNING 1) SELECT COUNT(*)::int FROM apagadas
            """)).Should().Be(0);

        // A API entra como dona das tabelas e continua lendo e gravando.
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "bia@teste.local");
        (await context.Usuario.CountAsync()).Should().Be(2);
    }

    [Fact]
    public async Task Script_ComTabelaDeOutroDono_ParaSemMudarNada()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        await context.GetService<IMigrator>().MigrateAsync(PostgresMigrationFixture.TemaMigration);
        await CriarPapelAsync(context, "outro_dono_teste");
        await context.Database.ExecuteSqlRawAsync("""ALTER TABLE public."Cartao" OWNER TO outro_dono_teste""");

        var rodar = () => context.Database.ExecuteSqlRawAsync(TabelasProtegidas.Script());

        (await rodar.Should().ThrowAsync<PostgresException>()).Which.MessageText.Should().Contain("Cartao");
        (await TabelasAbertasAsync(context)).Should().Contain(["Usuario", "Transacao", "Cartao"]);
    }

    private static Task<List<string>> TabelasAbertasAsync(ApplicationDBContext context) =>
        context.Database.SqlQuery<string>($"""
            SELECT relname::text AS "Value" FROM pg_class
            WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r', 'p') AND NOT relrowsecurity
            """).ToListAsync();

    /// <summary>Papéis valem para o servidor todo, então podem ter ficado de uma execução anterior.</summary>
    private static Task CriarPapelAsync(ApplicationDBContext context, string nome) =>
        context.Database.ExecuteSqlRawAsync($"""
            DO $$ BEGIN
              IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '{nome}') THEN CREATE ROLE {nome}; END IF;
            END $$;
            """);

    private static async Task<int> ComoPublicoAsync(ApplicationDBContext context, string sql)
    {
        await using var transacao = await context.Database.BeginTransactionAsync();
        await context.Database.ExecuteSqlRawAsync("SET LOCAL ROLE acesso_publico_teste");
        await using var comando = context.Database.GetDbConnection().CreateCommand();
        comando.CommandText = sql;
        var total = (int)(await comando.ExecuteScalarAsync())!;
        await transacao.RollbackAsync();
        return total;
    }
}
