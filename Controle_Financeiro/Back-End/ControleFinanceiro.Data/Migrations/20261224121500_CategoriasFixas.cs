using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

[DbContext(typeof(ApplicationDBContext))]
[Migration("20261224121500_CategoriasFixas")]
public partial class CategoriasFixas : Migration
{
    /// <summary>O mesmo SQL do script do Supabase, para os testes valerem para os dois.</summary>
    public static string Script()
    {
        using var arquivo = typeof(CategoriasFixas).Assembly.GetManifestResourceStream("CategoriasFixas.sql")!;
        using var leitor = new StreamReader(arquivo);
        return leitor.ReadToEnd();
    }

    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder) => migrationBuilder.Sql(Script());

    /// <summary>
    /// Não desfaz nada: a versão anterior funciona com as categorias fixas, e os nomes antigos ficam em CategoriaAntiga.
    /// </summary>
    protected override void Down(MigrationBuilder migrationBuilder)
    {
    }
}
