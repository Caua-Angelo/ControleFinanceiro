using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Test.Fixtures;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class InvestimentoMigrationTests
{
    [Fact]
    public void ValidarProtecaoBanco_DeveAceitarBancoDedicadoComConfirmacaoExplicita()
    {
        var connectionString = "Host=localhost;Database=controle_financeiro_test;Username=postgres;Password=nao-real";

        var act = () => PostgresMigrationFixture.ValidateSafetyConfiguration(
            connectionString,
            PostgresMigrationFixture.SchemaResetConfirmation);

        Assert.Null(Record.Exception(act));
    }

    [Theory]
    [InlineData("Host=localhost;Database=controle_financeiro;Username=postgres;Password=nao-real", "I_UNDERSTAND_DROP_PUBLIC_SCHEMA")]
    [InlineData("Host=localhost;Database=controle_financeiro_test;Username=postgres;Password=nao-real", null)]
    public void ValidarProtecaoBanco_DeveRejeitarBancoNaoIsoladoOuSemConfirmacao(string connectionString, string? confirmacao)
    {
        Assert.Throws<InvalidOperationException>(() =>
            PostgresMigrationFixture.ValidateSafetyConfiguration(connectionString, confirmacao));
    }

    [Fact]
    public async Task Up_ConverteSomenteDespesasComCategoriaInvestimento_EDownFalhaSemAlterarDados()
    {
        var fixture = new PostgresMigrationFixture();
        await using var context = await fixture.CreateContextAsync();

        var usuario = await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "migration@test.local");
        var categoriaInvestimento = new Categoria("Investimento", FinalidadeCategoria.Investimento);
        var categoriaDespesa = new Categoria("Despesa", FinalidadeCategoria.Despesa);
        context.AddRange(categoriaInvestimento, categoriaDespesa);
        await context.SaveChangesAsync();
        // Sem o limite, que só existe a partir da migration PagamentoDeFatura.
        var cartao = new { Id = await PostgresMigrationFixture.InserirCartaoLegadoAsync(context, usuario.Id) };

        // Dados legados (despesa com categoria de investimento) são inválidos para o domínio atual,
        // por isso são gravados diretamente por SQL, como existiam antes da migration.
        var alvoId = await InserirTransacaoLegadaAsync(context, "Alvo com cartao", 100.50m, TipoTransacao.Despesa, categoriaInvestimento.Id, usuario.Id, new DateOnly(2026, 1, 2), cartao.Id);
        await InserirTransacaoLegadaAsync(context, "Alvo sem cartao", 25m, TipoTransacao.Despesa, categoriaInvestimento.Id, usuario.Id, new DateOnly(2026, 1, 3), null);
        var despesaNaoAlvoId = await InserirTransacaoLegadaAsync(context, "Despesa comum", 40m, TipoTransacao.Despesa, categoriaDespesa.Id, usuario.Id, new DateOnly(2026, 1, 4), null);
        var investimentoExistenteId = await InserirTransacaoLegadaAsync(context, "Investimento existente", 60m, TipoTransacao.Investimento, categoriaInvestimento.Id, usuario.Id, new DateOnly(2026, 1, 5), null);

        var cartaoId = cartao.Id;
        await context.GetService<IMigrator>().MigrateAsync(PostgresMigrationFixture.InvestmentMigration);
        // Só as colunas que existiam nesta migration: o modelo atual já tem outras.
        var alvoComCartao = await context.Transacao
            .Where(t => t.Id == alvoId)
            .Select(t => new { t.Tipo, t.CartaoId, t.Descricao, t.Valor, t.Data, t.CategoriaId, t.UsuarioId })
            .SingleAsync();

        Assert.Equal(TipoTransacao.Investimento, alvoComCartao.Tipo);
        Assert.Null(alvoComCartao.CartaoId);
        Assert.Equal("Alvo com cartao", alvoComCartao.Descricao);
        Assert.Equal(100.50m, alvoComCartao.Valor);
        Assert.Equal(new DateOnly(2026, 1, 2), alvoComCartao.Data);
        Assert.Equal(categoriaInvestimento.Id, alvoComCartao.CategoriaId);
        Assert.Equal(usuario.Id, alvoComCartao.UsuarioId);
        Assert.Equal(TipoTransacao.Despesa, await context.Transacao.Where(t => t.Id == despesaNaoAlvoId).Select(t => t.Tipo).SingleAsync());
        Assert.Equal(TipoTransacao.Investimento, await context.Transacao.Where(t => t.Id == investimentoExistenteId).Select(t => t.Tipo).SingleAsync());
        Assert.Equal(cartaoId, await context.Cartao.Where(c => c.Id == cartaoId).Select(c => c.Id).SingleAsync());
        Assert.Equal(3, await context.Transacao.CountAsync(t => t.Tipo == TipoTransacao.Investimento));

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            context.GetService<IMigrator>().MigrateAsync(PostgresMigrationFixture.PreviousMigration));
        Assert.Equal(TipoTransacao.Investimento, await context.Transacao.Where(t => t.Id == alvoId).Select(t => t.Tipo).SingleAsync());

        await context.DisposeAsync();
        await using var emptyContext = await fixture.CreateContextAsync();
        await emptyContext.GetService<IMigrator>().MigrateAsync(PostgresMigrationFixture.InvestmentMigration);
        Assert.Equal(0, await emptyContext.Transacao.CountAsync());
    }

    private static async Task<int> InserirTransacaoLegadaAsync(
        DbContext context, string descricao, decimal valor, TipoTransacao tipo,
        int categoriaId, int usuarioId, DateOnly data, int? cartaoId)
    {
        var connection = context.Database.GetDbConnection();
        if (connection.State != System.Data.ConnectionState.Open)
            await connection.OpenAsync();

        await using var command = connection.CreateCommand();
        command.CommandText = """
            INSERT INTO public."Transacao" ("Descricao", "Valor", "Tipo", "CategoriaId", "UsuarioId", "Data", "CartaoId")
            VALUES (@descricao, @valor, @tipo, @categoriaId, @usuarioId, @data, @cartaoId)
            RETURNING "Id";
            """;
        command.Parameters.Add(new Npgsql.NpgsqlParameter("descricao", descricao));
        command.Parameters.Add(new Npgsql.NpgsqlParameter("valor", valor));
        command.Parameters.Add(new Npgsql.NpgsqlParameter("tipo", (int)tipo));
        command.Parameters.Add(new Npgsql.NpgsqlParameter("categoriaId", categoriaId));
        command.Parameters.Add(new Npgsql.NpgsqlParameter("usuarioId", usuarioId));
        command.Parameters.Add(new Npgsql.NpgsqlParameter("data", data));
        command.Parameters.Add(new Npgsql.NpgsqlParameter("cartaoId", NpgsqlTypes.NpgsqlDbType.Integer) { Value = (object?)cartaoId ?? DBNull.Value });

        return Convert.ToInt32(await command.ExecuteScalarAsync());
    }
}
