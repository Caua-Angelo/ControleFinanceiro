using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

[DbContext(typeof(ApplicationDBContext))]
[Migration("20261225130000_MetasPelaSobra")]
public partial class MetasPelaSobra : Migration
{
    /// <summary>O mesmo SQL do script do Supabase, para os testes valerem para os dois.</summary>
    public static string Script()
    {
        using var arquivo = typeof(MetasPelaSobra).Assembly.GetManifestResourceStream("MetasPelaSobra.sql")!;
        using var leitor = new StreamReader(arquivo);
        return leitor.ReadToEnd();
    }

    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder) => migrationBuilder.Sql(Script());

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.Sql("""
        ALTER TABLE public."Meta" DROP COLUMN IF EXISTS "Desde";
        ALTER TABLE public."Meta" DROP COLUMN IF EXISTS "Ordem";
        """);
}
