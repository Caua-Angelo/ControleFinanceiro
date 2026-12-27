using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

[DbContext(typeof(ApplicationDBContext))]
[Migration("20261227190000_NascimentoOpcional")]
public partial class NascimentoOpcional : Migration
{
    /// <summary>O mesmo SQL do script do Supabase, para os testes valerem para os dois.</summary>
    public static string Script()
    {
        using var arquivo = typeof(NascimentoOpcional).Assembly.GetManifestResourceStream("NascimentoOpcional.sql")!;
        using var leitor = new StreamReader(arquivo);
        return leitor.ReadToEnd();
    }

    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder) => migrationBuilder.Sql(Script());

    /// <summary>Falha se alguma conta já estiver sem a data: o banco antigo não aceita esse caso, e inventar uma data esconderia isso.</summary>
    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.Sql("""
        ALTER TABLE public."Usuario" ALTER COLUMN "DataNascimento" SET NOT NULL;
        """);
}
