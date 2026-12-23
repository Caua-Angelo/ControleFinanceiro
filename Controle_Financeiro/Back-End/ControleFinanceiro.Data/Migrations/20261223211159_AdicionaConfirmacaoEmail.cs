using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

/// <inheritdoc />
public partial class AdicionaConfirmacaoEmail : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateTime>(
            name: "CriadoEm",
            schema: "public",
            table: "Usuario",
            type: "timestamp with time zone",
            nullable: true);

        migrationBuilder.AddColumn<DateTime>(
            name: "EmailConfirmadoEm",
            schema: "public",
            table: "Usuario",
            type: "timestamp with time zone",
            nullable: true);

        migrationBuilder.CreateTable(
            name: "TokenConfirmacaoEmail",
            schema: "public",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                UsuarioId = table.Column<int>(type: "integer", nullable: false),
                HashToken = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                ExpiraEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                UsadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_TokenConfirmacaoEmail", x => x.Id);
                table.ForeignKey(
                    name: "FK_TokenConfirmacaoEmail_Usuario_UsuarioId",
                    column: x => x.UsuarioId,
                    principalSchema: "public",
                    principalTable: "Usuario",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_TokenConfirmacaoEmail_HashToken",
            schema: "public",
            table: "TokenConfirmacaoEmail",
            column: "HashToken",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_TokenConfirmacaoEmail_UsuarioId_CriadoEm",
            schema: "public",
            table: "TokenConfirmacaoEmail",
            columns: new[] { "UsuarioId", "CriadoEm" });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "TokenConfirmacaoEmail",
            schema: "public");

        migrationBuilder.DropColumn(
            name: "CriadoEm",
            schema: "public",
            table: "Usuario");

        migrationBuilder.DropColumn(
            name: "EmailConfirmadoEm",
            schema: "public",
            table: "Usuario");
    }
}
