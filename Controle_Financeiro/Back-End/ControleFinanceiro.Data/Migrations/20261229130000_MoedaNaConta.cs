using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

[DbContext(typeof(ApplicationDBContext))]
[Migration("20261229130000_MoedaNaConta")]
public partial class MoedaNaConta : Migration
{
    /// <summary>O mesmo SQL do script do Supabase, para os testes valerem para os dois.</summary>
    public static string Script()
    {
        using var arquivo = typeof(MoedaNaConta).Assembly.GetManifestResourceStream("MoedaNaConta.sql")!;
        using var leitor = new StreamReader(arquivo);
        return leitor.ReadToEnd();
    }

    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder) => migrationBuilder.Sql(Script());

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.Sql("""
        ALTER TABLE public."Usuario" DROP COLUMN IF EXISTS "Moeda";
        """);
}
