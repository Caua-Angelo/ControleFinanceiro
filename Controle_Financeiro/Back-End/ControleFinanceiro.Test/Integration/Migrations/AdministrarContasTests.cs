using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class AdministrarContasTests
{
    [Fact]
    public async Task Up_NaoMudaAsContas_AceitaRodarDeNovo_EDownDesfaz()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.LoginGoogleMigration);
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");

        await migrator.MigrateAsync(PostgresMigrationFixture.AdministrarContasMigration);
        // Entre o script e a publicação, a API anterior ainda cadastra sem as colunas novas.
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "bia@teste.local");
        context.ChangeTracker.Clear();
        (await context.Usuario.Select(u => new { u.BloqueadoEm, u.UltimoAcesso }).ToListAsync())
            .Should().HaveCount(2).And.AllBeEquivalentTo(new { BloqueadoEm = (DateTime?)null, UltimoAcesso = (DateOnly?)null });

        (await context.Usuario.SingleAsync(u => u.Email == "ana@teste.local")).Bloquear(DateTime.UtcNow);
        await context.SaveChangesAsync();
        await context.Database.ExecuteSqlRawAsync(AdministrarContas.Script());
        (await context.Usuario.CountAsync(u => u.BloqueadoEm != null)).Should().Be(1);

        await migrator.MigrateAsync(PostgresMigrationFixture.LoginGoogleMigration);
        (await context.Database.SqlQuery<int>($"""
            SELECT COUNT(*)::int AS "Value" FROM information_schema.columns
            WHERE table_name = 'Usuario' AND column_name IN ('BloqueadoEm', 'UltimoAcesso')
            """).SingleAsync()).Should().Be(0);
        (await context.Database.SqlQuery<int>($"""SELECT COUNT(*)::int AS "Value" FROM public."Usuario" """).SingleAsync()).Should().Be(2);
    }

    [Fact]
    public async Task RegistrarAcesso_GuardaODia_NaoVolta_ENaoMexeNasOutras()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        await context.Database.MigrateAsync();
        var ana = new Usuario("Ana", null, "ana@acesso.local", "hash");
        var bia = new Usuario("Bia", null, "bia@acesso.local", "hash");
        context.AddRange(ana, bia);
        await context.SaveChangesAsync();
        var repositorio = new UsuarioRepository(context);
        var dia = new DateOnly(2027, 1, 2);

        await repositorio.RegistrarAcessoAsync(ana.Id, dia);
        await repositorio.RegistrarAcessoAsync(ana.Id, dia.AddDays(-1));

        (await repositorio.GetSessaoAsync(ana.Id))!.UltimoAcesso.Should().Be(dia);
        (await repositorio.GetSessaoAsync(bia.Id))!.UltimoAcesso.Should().BeNull();
    }

    [Fact]
    public async Task ContaBloqueada_NaoRecebeLembrete()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        await context.Database.MigrateAsync();
        foreach (var email in new[] { "livre@lembrete.local", "bloqueada@lembrete.local" })
        {
            var usuario = new Usuario("Conta Teste", null, email, "hash");
            usuario.ConfirmarEmail(DateTime.UtcNow);
            if (email.StartsWith("bloqueada"))
                usuario.Bloquear(DateTime.UtcNow);
            context.AddRange(usuario, new Cartao("Nubank", "cartao-roxo", 10, 17, usuario));
        }
        await context.SaveChangesAsync();

        var contas = await new LembreteVencimentoRepository(context).ListarContasAsync();

        contas.Select(c => c.Email).Should().Equal("livre@lembrete.local");
    }
}
