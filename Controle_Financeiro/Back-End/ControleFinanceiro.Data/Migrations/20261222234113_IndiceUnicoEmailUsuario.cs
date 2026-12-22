using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations
{
    /// <inheritdoc />
    public partial class IndiceUnicoEmailUsuario : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Contas antigas podem ter maiúsculas ou espaços; sem isso, o índice deixaria passar repetidos.
            migrationBuilder.Sql("""
                UPDATE public."Usuario"
                SET "Email" = lower(btrim("Email"))
                WHERE "Email" <> lower(btrim("Email"));
                """);

            migrationBuilder.CreateIndex(
                name: "IX_Usuario_Email",
                schema: "public",
                table: "Usuario",
                column: "Email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Usuario_Email",
                schema: "public",
                table: "Usuario");
        }
    }
}
