using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

[DbContext(typeof(ApplicationDBContext))]
[Migration("20261225103000_LimitesEmPercentual")]
public partial class LimitesEmPercentual : Migration
{
    /// <summary>O mesmo SQL do script do Supabase, para os testes valerem para os dois.</summary>
    public static string Script()
    {
        using var arquivo = typeof(LimitesEmPercentual).Assembly.GetManifestResourceStream("LimitesEmPercentual.sql")!;
        using var leitor = new StreamReader(arquivo);
        return leitor.ReadToEnd();
    }

    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder) => migrationBuilder.Sql(Script());

    /// <summary>Apaga os limites em % e o do total, que a versão anterior não sabe ler.</summary>
    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.Sql("""
        DELETE FROM public."Orcamento" WHERE "Valor" IS NULL OR "CategoriaId" IS NULL;
        DROP INDEX IF EXISTS public."IX_Orcamento_UsuarioId_Total";
        ALTER TABLE public."Orcamento" DROP CONSTRAINT IF EXISTS "CK_Orcamento_ValorOuPercentual";
        ALTER TABLE public."Orcamento" DROP COLUMN IF EXISTS "Percentual";
        ALTER TABLE public."Orcamento" ALTER COLUMN "Valor" SET NOT NULL;
        ALTER TABLE public."Orcamento" ALTER COLUMN "CategoriaId" SET NOT NULL;
        """);
}
