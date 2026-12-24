using ControleFinanceiro.Application.Services;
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
public sealed class MetasMigrationTests
{
    [Fact]
    public async Task Up_MantemAsContas_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.TrocaEmailMigration);
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");

        await migrator.MigrateAsync(PostgresMigrationFixture.MetasMigration);
        (await context.Usuario.CountAsync()).Should().Be(1);
        (await context.Meta.CountAsync()).Should().Be(0);

        await migrator.MigrateAsync(PostgresMigrationFixture.TrocaEmailMigration);
        (await context.Usuario.CountAsync()).Should().Be(1);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.tables WHERE table_name = 'Meta'
            """).SingleAsync()).Should().Be(0);
    }

    [Fact]
    public async Task GravacoesAoMesmoTempo_NenhumValorSePerde()
    {
        var fixture = new PostgresMigrationFixture();
        await using var context = await fixture.CreateContextAsync();
        await context.GetService<IMigrator>().MigrateAsync();
        var usuario = new Usuario("Ana", new DateOnly(1999, 1, 1), "ana@teste.local", "hash");
        context.Add(usuario);
        await context.SaveChangesAsync();
        var meta = new Meta(usuario.Id, "Viagem", 2000m, null, new DateOnly(2026, 12, 24));
        context.Add(meta);
        await context.SaveChangesAsync();
        await using var outroContext = new ApplicationDBContext(
            new DbContextOptionsBuilder<ApplicationDBContext>().UseNpgsql(fixture.ConnectionString).Options);
        // Este contexto continua com o total antigo (zero) enquanto o outro grava.
        var atrasado = Servico(context);
        var outro = Servico(outroContext);

        await outro.GuardarAsync(meta.Id, 50m, usuario.Id);
        (await atrasado.GuardarAsync(meta.Id, 50m, usuario.Id)).Guardado.Should().Be(100m);

        // Agora o outro está atrasado: ele ainda acha que há 50 e tenta retirar mais do que sobrou.
        await atrasado.RetirarAsync(meta.Id, 80m, usuario.Id);
        var acao = () => outro.RetirarAsync(meta.Id, 50m, usuario.Id);

        await acao.Should().ThrowAsync<DomainExceptionValidation>();
        (await context.Meta.AsNoTracking().SingleAsync()).Guardado.Should().Be(20m);
    }

    private static MetaService Servico(ApplicationDBContext context) =>
        new(new MetaRepository(context), new LimitesUsoOpcoes(), TimeProvider.System);
}
