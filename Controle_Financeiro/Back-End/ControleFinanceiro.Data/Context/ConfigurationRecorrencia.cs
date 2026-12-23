using ControleFinanceiro.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ControleFinanceiro.Infraestructure.Data
{
    public class ConfigurationRecorrencia : IEntityTypeConfiguration<Recorrencia>
    {
        public void Configure(EntityTypeBuilder<Recorrencia> builder)
        {
            builder.ToTable("Recorrencia");

            builder.HasKey(r => r.Id);

            builder.Property(r => r.Descricao)
                   .IsRequired()
                   .HasMaxLength(100);

            builder.Property(r => r.Valor)
                   .IsRequired()
                   .HasColumnType("decimal(18,2)");

            builder.Property(r => r.Tipo)
                   .IsRequired()
                   .HasConversion<int>();

            // Se duas chamadas lançam o mesmo mês juntas, só a primeira encontra a data antiga e grava.
            builder.Property(r => r.ProximaData)
                   .IsConcurrencyToken();

            builder.HasOne(r => r.Usuario)
                   .WithMany()
                   .HasForeignKey(r => r.UsuarioId)
                   .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(r => r.Categoria)
                   .WithMany()
                   .HasForeignKey(r => r.CategoriaId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(r => r.Cartao)
                   .WithMany()
                   .HasForeignKey(r => r.CartaoId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(r => new { r.UsuarioId, r.ProximaData });
        }
    }
}
