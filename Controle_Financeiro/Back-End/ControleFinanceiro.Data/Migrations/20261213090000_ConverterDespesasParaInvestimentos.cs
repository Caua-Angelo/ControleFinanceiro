using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations
{
    [DbContext(typeof(ApplicationDBContext))]
    [Migration("20261213090000_ConverterDespesasParaInvestimentos")]
    public partial class ConverterDespesasParaInvestimentos : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE public."Transacao" AS t
                SET "Tipo" = 3,
                    "CartaoId" = NULL
                FROM public."Categoria" AS c
                WHERE t."CategoriaId" = c."Id"
                  AND t."Tipo" = 2
                  AND c."Finalidade" = 3;
                """);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            throw new InvalidOperationException(
                "Esta migration altera dados sem informação suficiente para reverter com segurança. " +
                "Restaure o backup anterior antes de voltar a versão antiga ou aplique uma correção para frente.");
        }
    }
}
