using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

[DbContext(typeof(ApplicationDBContext))]
[Migration("20270101140000_LoginGoogle")]
public partial class LoginGoogle : Migration
{
    /// <summary>O mesmo SQL do script do Supabase, para os testes valerem para os dois.</summary>
    public static string Script()
    {
        using var arquivo = typeof(LoginGoogle).Assembly.GetManifestResourceStream("LoginGoogle.sql")!;
        using var leitor = new StreamReader(arquivo);
        return leitor.ReadToEnd();
    }

    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder) => migrationBuilder.Sql(Script());

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.Sql("""
        DROP INDEX IF EXISTS public."IX_Usuario_GoogleId";
        ALTER TABLE public."Usuario" DROP COLUMN IF EXISTS "GoogleId";
        UPDATE public."Usuario" SET "HashSenha" = '' WHERE "HashSenha" IS NULL;
        ALTER TABLE public."Usuario" ALTER COLUMN "HashSenha" SET NOT NULL;
        """);
}
