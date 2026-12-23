using ControleFinanceiro.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ControleFinanceiro.Infraestructure.Data
{
    public class ConfigurationOrcamento : IEntityTypeConfiguration<Orcamento>
    {
        public void Configure(EntityTypeBuilder<Orcamento> builder)
        {
            builder.ToTable("Orcamento");

            builder.HasKey(o => o.Id);

            builder.Property(o => o.Valor)
                   .IsRequired()
                   .HasColumnType("decimal(18,2)");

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
        }
    }
}
