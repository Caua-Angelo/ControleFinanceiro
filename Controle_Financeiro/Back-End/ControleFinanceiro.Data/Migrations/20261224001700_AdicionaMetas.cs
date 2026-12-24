using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

/// <inheritdoc />
public partial class AdicionaMetas : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Meta",
            schema: "public",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                UsuarioId = table.Column<int>(type: "integer", nullable: false),
                Nome = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                Valor = table.Column<decimal>(type: "numeric(18,2)", nullable: false),
                Guardado = table.Column<decimal>(type: "numeric(18,2)", nullable: false),
                Prazo = table.Column<DateOnly>(type: "date", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Meta", x => x.Id);
                table.ForeignKey(
                    name: "FK_Meta_Usuario_UsuarioId",
                    column: x => x.UsuarioId,
                    principalSchema: "public",
                    principalTable: "Usuario",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Meta_UsuarioId",
            schema: "public",
            table: "Meta",
            column: "UsuarioId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Meta",
            schema: "public");
    }
}
