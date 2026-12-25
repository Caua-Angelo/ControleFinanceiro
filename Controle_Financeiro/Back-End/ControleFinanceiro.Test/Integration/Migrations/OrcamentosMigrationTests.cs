using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class OrcamentosMigrationTests
{
    [Fact]
    public async Task Up_MantemAsCategorias_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.RecorrenciasMigration);
        context.Add(new Categoria("Mercado", FinalidadeCategoria.Despesa));
        await context.SaveChangesAsync();

        await migrator.MigrateAsync(PostgresMigrationFixture.OrcamentosMigration);
        (await context.Categoria.CountAsync()).Should().Be(1);
        (await ContarLimitesAsync(context)).Should().Be(0);

        await migrator.MigrateAsync(PostgresMigrationFixture.RecorrenciasMigration);
        (await context.Categoria.CountAsync()).Should().Be(1);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.tables WHERE table_name = 'Orcamento'
            """).SingleAsync()).Should().Be(0);
    }

    [Fact]
    public async Task ExcluirCategoria_LevaOLimiteJunto()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var (usuario, categoria) = await PrepararAsync(context);
        context.Add(new Orcamento(usuario.Id, categoria, 800m));
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();

        context.Remove(await context.Categoria.SingleAsync(c => c.Id == categoria.Id));
        await context.SaveChangesAsync();

        (await context.Orcamento.CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task DuasGravacoesJuntas_FicamComUmLimiteSo()
    {
        var fixture = new PostgresMigrationFixture();
        await using var context = await fixture.CreateContextAsync();
        var (usuario, categoria) = await PrepararAsync(context);
        await using var outroContext = new ApplicationDBContext(
            new DbContextOptionsBuilder<ApplicationDBContext>().UseNpgsql(fixture.ConnectionString).Options);
        var primeiro = new OrcamentoRepository(context);
        var segundo = new OrcamentoRepository(outroContext);
        primeiro.Adicionar(new Orcamento(usuario.Id, categoria, 800m));
        segundo.Adicionar(new Orcamento(usuario.Id, categoria, 900m));

        await primeiro.SalvarAsync();
        var acao = () => segundo.SalvarAsync();

        await acao.Should().ThrowAsync<OperacaoInvalidaException>();
        (await context.Orcamento.AsNoTracking().SingleAsync()).Valor.Should().Be(800m);
    }

    /// <summary>Roda o mesmo SQL entregue para o Supabase, com um limite em reais já gravado.</summary>
    [Fact]
    public async Task LimitesEmPercentual_MantemOsAtuais_EAceitaRodarDeNovo()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.CategoriasFixasMigration);
        await context.Database.ExecuteSqlRawAsync("""
            INSERT INTO public."Usuario" ("Nome", "Email", "HashSenha", "DataNascimento") VALUES ('Ana', 'ana@teste.local', 'hash', DATE '1990-01-01');
            INSERT INTO public."Orcamento" ("UsuarioId", "CategoriaId", "Valor")
            SELECT u."Id", (SELECT min("Id") FROM public."Categoria" WHERE "Finalidade" = 1), 800 FROM public."Usuario" u;
            """);

        await migrator.MigrateAsync(PostgresMigrationFixture.LimitesEmPercentualMigration);
        await context.Database.ExecuteSqlRawAsync(LimitesEmPercentual.Script());

        (await context.Orcamento.AsNoTracking().SingleAsync()).Should().BeEquivalentTo(new { Valor = 800m, Percentual = (decimal?)null });
    }

    [Fact]
    public async Task Total_SoUmPorConta()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var (usuario, _) = await PrepararAsync(context);
        var repositorio = new OrcamentoRepository(context);
        repositorio.Adicionar(new Orcamento(usuario.Id, null, null, 60m));
        await repositorio.SalvarAsync();

        repositorio.Adicionar(new Orcamento(usuario.Id, null, 900m));
        var acao = () => repositorio.SalvarAsync();

        await acao.Should().ThrowAsync<OperacaoInvalidaException>();
    }

    [Fact]
    public async Task Banco_RecusaLimiteComReaisEPercentual()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var (usuario, _) = await PrepararAsync(context);

        var acao = () => context.Database.ExecuteSqlAsync(
            $"""INSERT INTO public."Orcamento" ("UsuarioId", "Valor", "Percentual") VALUES ({usuario.Id}, 800, 10)""");

        (await acao.Should().ThrowAsync<Npgsql.PostgresException>()).Which.ConstraintName.Should().Be("CK_Orcamento_ValorOuPercentual");
    }

    private static Task<int> ContarLimitesAsync(ApplicationDBContext context) =>
        context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM public."Orcamento" """).SingleAsync();

    private static async Task<(Usuario Usuario, Categoria Categoria)> PrepararAsync(ApplicationDBContext context)
    {
        await context.GetService<IMigrator>().MigrateAsync();
        var usuario = new Usuario("Ana", new DateOnly(1999, 1, 1), "ana@teste.local", "hash");
        var categoria = new Categoria("Mercado", FinalidadeCategoria.Despesa);
        context.AddRange(usuario, categoria);
        await context.SaveChangesAsync();
        return (usuario, categoria);
    }
}
