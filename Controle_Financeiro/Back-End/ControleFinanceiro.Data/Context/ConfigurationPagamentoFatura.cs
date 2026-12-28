using ControleFinanceiro.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ControleFinanceiro.Infraestructure.Data
{
    public class ConfigurationPagamentoFatura : IEntityTypeConfiguration<PagamentoFatura>
    {
        public void Configure(EntityTypeBuilder<PagamentoFatura> builder)
        {
            builder.ToTable("PagamentoFatura");

            builder.HasKey(p => p.Id);

            builder.Property(p => p.Valor)
                   .IsRequired()
                   .HasColumnType("decimal(18,2)");

            builder.HasIndex(p => new { p.UsuarioId, p.CartaoId, p.Mes });

            builder.HasOne<Usuario>()
                   .WithMany()
                   .HasForeignKey(p => p.UsuarioId)
                   .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne<Cartao>()
                   .WithMany()
                   .HasForeignKey(p => p.CartaoId)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
