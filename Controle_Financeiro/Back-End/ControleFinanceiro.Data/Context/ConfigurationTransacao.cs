
using ControleFinanceiro.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ControleFinanceiro.Infraestructure.Data
{
    public class ConfigurationTransacao : IEntityTypeConfiguration<Transacao>
    {
        public void Configure(EntityTypeBuilder<Transacao> builder)
        {
            builder.ToTable("Transacao");

            // Chave primária
            builder.HasKey(t => t.Id);

            // Descrição
            builder.Property(t => t.Descricao)
                   .IsRequired()
                   .HasMaxLength(100);

            // Valor
            builder.Property(t => t.Valor)
                   .IsRequired()
                   .HasColumnType("decimal(18,2)");

            // Tipo (enum)
            builder.Property(t => t.Tipo)
                   .IsRequired()
                   .HasConversion<int>();

            // Relacionamento com Categoria (N -> 1)
            builder.HasOne(t => t.Categoria)
                   .WithMany(c => c.Transacoes)
                   .HasForeignKey(t => t.CategoriaId)
                   .OnDelete(DeleteBehavior.Restrict);

            // Relacionamento com Usuario (N -> 1)
            builder.HasOne(t => t.Usuario)
                   .WithMany(u => u.Transacao)
                   .HasForeignKey(t => t.UsuarioId)
                   .OnDelete(DeleteBehavior.Cascade);

            // Relacionamento opcional com Cartao (N -> 1)
            builder.HasOne(t => t.Cartao)
                   .WithMany()
                   .HasForeignKey(t => t.CartaoId)
                   .IsRequired(false)
                   .OnDelete(DeleteBehavior.Restrict);

            // Excluir a recorrência mantém o que ela já lançou.
            builder.HasOne(t => t.Recorrencia)
                   .WithMany()
                   .HasForeignKey(t => t.RecorrenciaId)
                   .IsRequired(false)
                   .OnDelete(DeleteBehavior.SetNull);

            builder.Property(t => t.IdentificadorImportacao)
                   .HasMaxLength(64);

            // Até 8 casas, para frações de cripto.
            builder.Property(t => t.Quantidade)
                   .HasColumnType("numeric(20,8)");

            // O padrão no banco deixa a API anterior lançar entre o script e a publicação.
            builder.Property(t => t.Devolucao)
                   .HasDefaultValue(false);

            // Declarado porque o índice de baixo, que é parcial, não serve para listar as transações da conta.
            builder.HasIndex(t => t.UsuarioId);

            // Mesmo com dois pedidos ao mesmo tempo, a linha do extrato entra uma vez só em cada conta.
            builder.HasIndex(t => new { t.UsuarioId, t.IdentificadorImportacao })
                   .IsUnique()
                   .HasFilter("\"IdentificadorImportacao\" IS NOT NULL");
        }
    }
}
