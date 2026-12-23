using ControleFinanceiro.Infraestructure.Data;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Npgsql.EntityFrameworkCore.PostgreSQL.Infrastructure.Internal;

namespace ControleFinanceiro.Test.Unit.Repositorio;

public class ConfiguracaoPostgresTests
{
    [Fact]
    public void UsarPostgres_FixaAVersaoMinimaDoServidor()
    {
        var options = new DbContextOptionsBuilder<ApplicationDBContext>();

        options.UsarPostgres("Host=localhost;Database=teste");

#pragma warning disable EF1001 // Só a extensão interna do provedor mostra a versão configurada.
        options.Options.GetExtension<NpgsqlOptionsExtension>().PostgresVersion.Should().Be(new Version(14, 0));
#pragma warning restore EF1001
    }
}
