using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace ControleFinanceiro.Infra.Data.Migrations;

/// <inheritdoc />
public partial class AdicionaRecorrencias : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<int>(
            name: "RecorrenciaId",
            schema: "public",
            table: "Transacao",
            type: "integer",
            nullable: true);

        migrationBuilder.CreateTable(
            name: "Recorrencia",
            schema: "public",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Descricao = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                Valor = table.Column<decimal>(type: "numeric(18,2)", nullable: false),
                Tipo = table.Column<int>(type: "integer", nullable: false),
                CategoriaId = table.Column<int>(type: "integer", nullable: false),
                UsuarioId = table.Column<int>(type: "integer", nullable: false),
                CartaoId = table.Column<int>(type: "integer", nullable: true),
                DiaDoMes = table.Column<int>(type: "integer", nullable: false),
                ProximaData = table.Column<DateOnly>(type: "date", nullable: false),
                MesFinal = table.Column<DateOnly>(type: "date", nullable: true),
                Pausada = table.Column<bool>(type: "boolean", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Recorrencia", x => x.Id);
                table.ForeignKey(
                    name: "FK_Recorrencia_Cartao_CartaoId",
                    column: x => x.CartaoId,
                    principalSchema: "public",
                    principalTable: "Cartao",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_Recorrencia_Categoria_CategoriaId",
                    column: x => x.CategoriaId,
                    principalSchema: "public",
                    principalTable: "Categoria",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_Recorrencia_Usuario_UsuarioId",
                    column: x => x.UsuarioId,
                    principalSchema: "public",
                    principalTable: "Usuario",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Transacao_RecorrenciaId",
            schema: "public",
            table: "Transacao",
            column: "RecorrenciaId");

        migrationBuilder.CreateIndex(
            name: "IX_Recorrencia_CartaoId",
            schema: "public",
            table: "Recorrencia",
            column: "CartaoId");

        migrationBuilder.CreateIndex(
            name: "IX_Recorrencia_CategoriaId",
            schema: "public",
            table: "Recorrencia",
            column: "CategoriaId");

        migrationBuilder.CreateIndex(
            name: "IX_Recorrencia_UsuarioId_ProximaData",
            schema: "public",
            table: "Recorrencia",
            columns: new[] { "UsuarioId", "ProximaData" });

        migrationBuilder.AddForeignKey(
            name: "FK_Transacao_Recorrencia_RecorrenciaId",
            schema: "public",
            table: "Transacao",
            column: "RecorrenciaId",
            principalSchema: "public",
            principalTable: "Recorrencia",
            principalColumn: "Id",
            onDelete: ReferentialAction.SetNull);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Transacao_Recorrencia_RecorrenciaId",
            schema: "public",
            table: "Transacao");

        migrationBuilder.DropTable(
            name: "Recorrencia",
            schema: "public");

        migrationBuilder.DropIndex(
            name: "IX_Transacao_RecorrenciaId",
            schema: "public",
            table: "Transacao");

        migrationBuilder.DropColumn(
            name: "RecorrenciaId",
            schema: "public",
            table: "Transacao");
    }
}
