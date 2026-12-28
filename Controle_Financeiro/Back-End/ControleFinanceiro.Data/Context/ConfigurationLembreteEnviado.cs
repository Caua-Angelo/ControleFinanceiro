using ControleFinanceiro.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ControleFinanceiro.Infraestructure.Data
{
    public class ConfigurationLembreteEnviado : IEntityTypeConfiguration<LembreteEnviado>
    {
        public void Configure(EntityTypeBuilder<LembreteEnviado> builder)
        {
            builder.ToTable("LembreteEnviado");

            builder.HasKey(l => l.Id);

            // Um lembrete por fatura, mesmo com duas cópias da API no ar.
            builder.HasIndex(l => new { l.UsuarioId, l.CartaoId, l.Mes }).IsUnique();

            builder.HasIndex(l => l.EnviadoEm);

            builder.HasOne<Usuario>()
                   .WithMany()
                   .HasForeignKey(l => l.UsuarioId)
                   .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne<Cartao>()
                   .WithMany()
                   .HasForeignKey(l => l.CartaoId)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
