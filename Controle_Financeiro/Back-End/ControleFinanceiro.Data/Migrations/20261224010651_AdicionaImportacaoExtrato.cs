using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

/// <inheritdoc />
public partial class AdicionaImportacaoExtrato : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "IdentificadorImportacao",
            schema: "public",
            table: "Transacao",
            type: "character varying(64)",
            maxLength: 64,
            nullable: true);

        migrationBuilder.CreateIndex(
            name: "IX_Transacao_UsuarioId_IdentificadorImportacao",
            schema: "public",
            table: "Transacao",
            columns: new[] { "UsuarioId", "IdentificadorImportacao" },
            unique: true,
            filter: "\"IdentificadorImportacao\" IS NOT NULL");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_Transacao_UsuarioId_IdentificadorImportacao",
            schema: "public",
            table: "Transacao");

        migrationBuilder.DropColumn(
            name: "IdentificadorImportacao",
            schema: "public",
            table: "Transacao");
    }
}
