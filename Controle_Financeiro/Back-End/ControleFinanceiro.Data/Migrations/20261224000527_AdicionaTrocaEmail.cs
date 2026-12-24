using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

/// <inheritdoc />
public partial class AdicionaTrocaEmail : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "NovoEmail",
            schema: "public",
            table: "TokenConfirmacaoEmail",
            type: "text",
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "NovoEmail",
            schema: "public",
            table: "TokenConfirmacaoEmail");
    }
}
