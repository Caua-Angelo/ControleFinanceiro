using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

/// <inheritdoc />
public partial class AdicionaOrcamentos : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Orcamento",
            schema: "public",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                UsuarioId = table.Column<int>(type: "integer", nullable: false),
                CategoriaId = table.Column<int>(type: "integer", nullable: false),
                Valor = table.Column<decimal>(type: "numeric(18,2)", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Orcamento", x => x.Id);
                table.ForeignKey(
                    name: "FK_Orcamento_Categoria_CategoriaId",
                    column: x => x.CategoriaId,
                    principalSchema: "public",
                    principalTable: "Categoria",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_Orcamento_Usuario_UsuarioId",
                    column: x => x.UsuarioId,
                    principalSchema: "public",
                    principalTable: "Usuario",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Orcamento_CategoriaId",
            schema: "public",
            table: "Orcamento",
            column: "CategoriaId");

        migrationBuilder.CreateIndex(
            name: "IX_Orcamento_UsuarioId_CategoriaId",
            schema: "public",
            table: "Orcamento",
            columns: new[] { "UsuarioId", "CategoriaId" },
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Orcamento",
            schema: "public");
    }
}
