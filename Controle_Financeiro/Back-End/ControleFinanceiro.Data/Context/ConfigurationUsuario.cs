using ControleFinanceiro.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ControleFinanceiro.Infraestructure.Data
{
    public class ConfigurationUsuario : IEntityTypeConfiguration<Usuario>
    {
        public void Configure(EntityTypeBuilder<Usuario> builder)
        {
            builder.ToTable("Usuario");

            // Chave primária
            builder.HasKey(u => u.Id);

            builder.Property(u => u.Nome)
                   .IsRequired()
                   .HasMaxLength(100);

            builder.Property(u => u.VersaoSessao)
                   .IsRequired();

            builder.Property(u => u.GoogleId)
                   .HasMaxLength(255);

            builder.Property(u => u.Tema)
                   .HasMaxLength(10);

            builder.Property(u => u.Moeda)
                   .HasMaxLength(3);

            // O padrão no banco deixa a API anterior cadastrar entre o script e a publicação.
            builder.Property(u => u.MostrarProximaFatura)
                   .HasDefaultValue(false);

            // Sem HasDefaultValue(true): com ele o EF deixaria de gravar o "desligado" de uma conta nova.
            // O script do Supabase põe o padrão no banco para as contas que já existem.
            builder.Property(u => u.LembreteVencimento)
                   .IsRequired();

            //  Relacionamento 1 -> N (Usuário tem várias Transações)
            builder.HasMany(u => u.Transacao)
                   .WithOne(t => t.Usuario)
                   .HasForeignKey(t => t.UsuarioId)
                   .OnDelete(DeleteBehavior.Cascade);

            // O e-mail é gravado normalizado (Usuario.NormalizarEmail), então o índice comum basta.
            builder.HasIndex(u => u.Email).IsUnique();

            builder.HasIndex(u => u.GoogleId).IsUnique();
        }
    }
}
