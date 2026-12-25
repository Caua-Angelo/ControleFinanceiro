using ControleFinanceiro.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ControleFinanceiro.Infraestructure.Data
{
    public class ConfigurationMeta : IEntityTypeConfiguration<Meta>
    {
        public void Configure(EntityTypeBuilder<Meta> builder)
        {
            builder.ToTable("Meta");

            builder.HasKey(m => m.Id);

            builder.Property(m => m.Nome)
                   .IsRequired()
                   .HasMaxLength(Meta.TamanhoMaximoNome);

            builder.Property(m => m.Valor)
                   .IsRequired()
                   .HasColumnType("decimal(18,2)");

            builder.Property(m => m.Guardado)
                   .IsRequired()
                   .HasColumnType("decimal(18,2)");

            builder.HasOne<Usuario>()
                   .WithMany()
                   .HasForeignKey(m => m.UsuarioId)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
