using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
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
        (await context.Orcamento.CountAsync()).Should().Be(0);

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
