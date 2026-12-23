using ControleFinanceiro.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ControleFinanceiro.Infraestructure.Data
{
    public class ConfigurationTokenConfirmacaoEmail : IEntityTypeConfiguration<TokenConfirmacaoEmail>
    {
        public void Configure(EntityTypeBuilder<TokenConfirmacaoEmail> builder)
        {
            builder.ToTable("TokenConfirmacaoEmail");
            builder.HasKey(t => t.Id);

            builder.Property(t => t.HashToken).IsRequired().HasMaxLength(64);
            builder.Property(t => t.CriadoEm).IsRequired();
            builder.Property(t => t.ExpiraEm).IsRequired();

            builder.HasIndex(t => t.HashToken).IsUnique();
            builder.HasIndex(t => new { t.UsuarioId, t.CriadoEm });

            builder.HasOne(t => t.Usuario)
                   .WithMany()
                   .HasForeignKey(t => t.UsuarioId)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
