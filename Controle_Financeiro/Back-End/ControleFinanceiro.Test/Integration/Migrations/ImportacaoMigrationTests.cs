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
public sealed class ImportacaoMigrationTests
{
    private static readonly string Identificador = new('a', 64);

    [Fact]
    public async Task Up_MantemAsTransacoes_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.MetasMigration);
        var usuario = await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");
        await context.Database.ExecuteSqlAsync($"""
            INSERT INTO public."Categoria" ("Descricao", "Finalidade", "UsuarioId") VALUES ('Mercado', 1, {usuario.Id});
            INSERT INTO public."Transacao" ("Descricao", "Valor", "Tipo", "Data", "CategoriaId", "UsuarioId")
            SELECT d, 10, 2, DATE '2026-12-09', (SELECT "Id" FROM public."Categoria" WHERE "Descricao" = 'Mercado'), {usuario.Id}
            FROM unnest(ARRAY['Feira', 'Padaria']) d;
            """);

        await migrator.MigrateAsync(PostgresMigrationFixture.ImportacaoMigration);
        (await context.Transacao.AsNoTracking().Select(t => t.IdentificadorImportacao).ToListAsync())
            .Should().Equal(null, null);

        await migrator.MigrateAsync(PostgresMigrationFixture.MetasMigration);
        (await context.Transacao.CountAsync()).Should().Be(2);
    }

    [Fact]
    public async Task DoisPedidosAoMesmoTempo_OBancoRecusaOSegundoInteiro()
    {
        var fixture = new PostgresMigrationFixture();
        await using var context = await fixture.CreateContextAsync();
        await context.GetService<IMigrator>().MigrateAsync();
        var usuario = new Usuario("Ana", new DateOnly(1999, 1, 1), "ana@teste.local", "hash");
        var categoria = new Categoria("Mercado", FinalidadeCategoria.Despesa);
        context.AddRange(usuario, categoria);
        await context.SaveChangesAsync();
        Transacao Linha(string identificador, Usuario dono, Categoria daCategoria) => Transacao.DoExtrato(
            identificador, "Feira", 10m, TipoTransacao.Despesa, daCategoria, dono, new DateOnly(2026, 12, 9), null);

        await new TransacaoRepository(context).ImportarAsync([Linha(Identificador, usuario, categoria)]);

        await using var outroContext = new ApplicationDBContext(
            new DbContextOptionsBuilder<ApplicationDBContext>().UseNpgsql(fixture.ConnectionString).Options);
        var outroUsuario = await outroContext.Usuario.SingleAsync();
        var outraCategoria = await outroContext.Categoria.SingleAsync(c => c.Id == categoria.Id);
        var repositorio = new TransacaoRepository(outroContext);
        (await repositorio.ListarImportadosAsync(usuario.Id, [Identificador, new('b', 64)])).Should().Equal(Identificador);
        var segundo = () => repositorio.ImportarAsync(
            [Linha(new('b', 64), outroUsuario, outraCategoria), Linha(Identificador, outroUsuario, outraCategoria)]);

        await segundo.Should().ThrowAsync<OperacaoInvalidaException>().WithMessage("Este extrato acabou de ser importado. Atualize a página.");
        (await context.Transacao.AsNoTracking().CountAsync()).Should().Be(1);
    }
}
