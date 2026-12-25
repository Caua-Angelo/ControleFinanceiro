using ControleFinanceiro.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ControleFinanceiro.Infraestructure.Data
{
    public class ConfigurationOrcamento : IEntityTypeConfiguration<Orcamento>
    {
        public void Configure(EntityTypeBuilder<Orcamento> builder)
        {
            // Cada limite é em reais ou em % da receita, nunca os dois.
            builder.ToTable("Orcamento", tabela => tabela.HasCheckConstraint(
                "CK_Orcamento_ValorOuPercentual", "num_nonnulls(\"Valor\", \"Percentual\") = 1"));

            builder.HasKey(o => o.Id);

            builder.Property(o => o.Valor)
                   .HasColumnType("decimal(18,2)");

            builder.Property(o => o.Percentual)
                   .HasColumnType("decimal(5,2)");

            builder.HasOne<Usuario>()
                   .WithMany()
                   .HasForeignKey(o => o.UsuarioId)
                   .OnDelete(DeleteBehavior.Cascade);

            // A categoria excluída leva o limite junto.
            builder.HasOne<Categoria>()
                   .WithMany()
                   .HasForeignKey(o => o.CategoriaId)
                   .OnDelete(DeleteBehavior.Cascade);

            // Um limite por categoria em cada conta. As categorias básicas são usadas por várias contas.
            builder.HasIndex(o => new { o.UsuarioId, o.CategoriaId })
                   .IsUnique();

            // O índice acima não vale para o limite do total, porque nulos não se repetem no Postgres.
            builder.HasIndex(o => o.UsuarioId, "IX_Orcamento_UsuarioId_Total")
                   .IsUnique()
                   .HasFilter("\"CategoriaId\" IS NULL");
        }
    }
}
