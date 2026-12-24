using ControleFinanceiro.Domain.Enums;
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
public sealed class RecorrenciasMigrationTests
{
    private static readonly DateOnly Hoje = new(2026, 6, 23);

    [Fact]
    public async Task Up_MantemAsTransacoes_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.ConfirmacaoEmailMigration);
        var usuario = await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "antiga@test.local");
        await context.Database.ExecuteSqlAsync($"""
            INSERT INTO public."Categoria" ("Descricao", "Finalidade", "UsuarioId") VALUES ('Casa', 1, {usuario.Id});
            INSERT INTO public."Transacao" ("Descricao", "Valor", "Tipo", "Data", "CategoriaId", "UsuarioId")
            SELECT 'Mercado', 50, 2, DATE '2026-06-01', "Id", {usuario.Id} FROM public."Categoria" LIMIT 1;
            """);

        await migrator.MigrateAsync(PostgresMigrationFixture.RecorrenciasMigration);
        context.ChangeTracker.Clear();

        // Só as colunas que já existem nesta migration: o modelo atual pode ter outras.
        (await context.Transacao.Select(t => new { t.Descricao, t.RecorrenciaId }).SingleAsync())
            .Should().BeEquivalentTo(new { Descricao = "Mercado", RecorrenciaId = (int?)null });

        await migrator.MigrateAsync(PostgresMigrationFixture.ConfirmacaoEmailMigration);

        (await context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM public."Transacao" """).SingleAsync()).Should().Be(1);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.tables WHERE table_name = 'Recorrencia'
            """).SingleAsync()).Should().Be(0);
    }

    [Fact]
    public async Task DuasChamadasJuntas_LancamUmaVezSo_EExcluirMantemATransacao()
    {
        var fixture = new PostgresMigrationFixture();
        await using var context = await fixture.CreateContextAsync();
        await context.GetService<IMigrator>().MigrateAsync();
        var usuario = new Usuario("Ana", new DateOnly(1999, 1, 1), "ana@teste.local", "hash");
        var categoria = new Categoria("Moradia", FinalidadeCategoria.Despesa);
        context.AddRange(usuario, categoria);
        await context.SaveChangesAsync();
        context.Add(new Recorrencia("Aluguel", 1800m, TipoTransacao.Despesa, categoria, usuario, new DateOnly(2026, 6, 10), Hoje));
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();

        await using var outroContext = new ApplicationDBContext(
            new DbContextOptionsBuilder<ApplicationDBContext>().UseNpgsql(fixture.ConnectionString).Options);
        var primeiro = new RecorrenciaRepository(context);
        var segundo = new RecorrenciaRepository(outroContext);

        // As duas chamadas leem a recorrência vencida antes de qualquer uma gravar.
        var id = (await primeiro.ListarVencidasAsync(usuario.Id, Hoje)).Single();
        var lida = (await primeiro.BuscarAsync(id))!;
        var lidaPelaOutra = (await segundo.BuscarAsync(id))!;
        primeiro.Adicionar(lida.LancarVencidas(Hoje));
        segundo.Adicionar(lidaPelaOutra.LancarVencidas(Hoje));

        (await primeiro.SalvarLancamentosAsync()).Should().BeTrue();
        (await segundo.SalvarLancamentosAsync()).Should().BeFalse();

        (await context.Transacao.AsNoTracking().CountAsync()).Should().Be(1);
        (await primeiro.ListarVencidasAsync(usuario.Id, Hoje)).Should().BeEmpty();

        context.ChangeTracker.Clear();
        primeiro.Excluir((await primeiro.BuscarAsync(id))!);
        await primeiro.SalvarAsync();
        (await context.Transacao.AsNoTracking().SingleAsync()).RecorrenciaId.Should().BeNull();
    }

    [Fact]
    public async Task ListarVencidas_DeixaDeForaPausadasEncerradasEFuturas()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        await context.GetService<IMigrator>().MigrateAsync();
        var usuario = new Usuario("Ana", new DateOnly(1999, 1, 1), "ana@teste.local", "hash");
        var categoria = new Categoria("Moradia", FinalidadeCategoria.Despesa);
        Recorrencia Nova(DateOnly data, DateOnly? fim = null) =>
            new("Aluguel", 1800m, TipoTransacao.Despesa, categoria, usuario, data, Hoje, fim);
        var vencida = Nova(new DateOnly(2026, 6, 10), new DateOnly(2026, 6, 1));
        var encerrada = Nova(new DateOnly(2026, 4, 10), new DateOnly(2026, 4, 1));
        encerrada.LancarVencidas(Hoje);
        var pausada = Nova(new DateOnly(2026, 6, 10));
        pausada.Pausar();
        context.AddRange(vencida, encerrada, pausada, Nova(new DateOnly(2026, 6, 24)));
        await context.SaveChangesAsync();

        (await new RecorrenciaRepository(context).ListarVencidasAsync(usuario.Id, Hoje)).Should().Equal(vencida.Id);
    }
}
