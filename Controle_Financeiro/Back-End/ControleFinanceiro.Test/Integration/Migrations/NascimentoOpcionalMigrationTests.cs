using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class NascimentoOpcionalMigrationTests
{
    [Fact]
    public async Task Up_AceitaContaSemData_MantemAsDatas_EAceitaRodarDeNovo()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        var migrator = context.GetService<IMigrator>();
        await migrator.MigrateAsync(PostgresMigrationFixture.ProximaFaturaMigration);
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "ana@teste.local");
        context.ChangeTracker.Clear();
        var antes = await context.Usuario.Select(u => u.DataNascimento).SingleAsync();
        antes.Should().NotBeNull();

        await migrator.MigrateAsync(PostgresMigrationFixture.NascimentoOpcionalMigration);
        // Entre o script e a publicação, a API anterior ainda cadastra com a data.
        await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, "caio@teste.local");
        context.Usuario.Add(new Usuario("Bia", null, "bia@teste.local", "hash"));
        await context.SaveChangesAsync();
        await context.Database.ExecuteSqlRawAsync(NascimentoOpcional.Script());

        context.ChangeTracker.Clear();
        (await context.Usuario.SingleAsync(u => u.Email == "ana@teste.local")).DataNascimento.Should().Be(antes);
        (await context.Usuario.SingleAsync(u => u.Email == "bia@teste.local")).DataNascimento.Should().BeNull();
        (await context.Usuario.CountAsync()).Should().Be(3);
    }
}
