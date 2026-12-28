using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Infraestructure.Data
{
    public class ApplicationDBContext : DbContext
    {
        public ApplicationDBContext(DbContextOptions<ApplicationDBContext> options)
            : base(options)
        { }

        public DbSet<Usuario> Usuario { get; set; }
        public DbSet<Categoria> Categoria { get; set; }
        public DbSet<Transacao> Transacao{ get; set; }
        public DbSet<Cartao> Cartao { get; set; }
        public DbSet<CompraParcelada> CompraParcelada { get; set; }
        public DbSet<Parcela> Parcela { get; set; }
        public DbSet<Recorrencia> Recorrencia { get; set; }
        public DbSet<Orcamento> Orcamento { get; set; }
        public DbSet<Meta> Meta { get; set; }
        public DbSet<PagamentoFatura> PagamentoFatura { get; set; }
        public DbSet<LembreteEnviado> LembreteEnviado { get; set; }
        public DbSet<TokenRecuperacaoSenha> TokenRecuperacaoSenha { get; set; }
        public DbSet<TokenConfirmacaoEmail> TokenConfirmacaoEmail { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {

            builder.HasDefaultSchema("public");

            builder.ApplyConfiguration(new ConfigurationUsuario());
            builder.ApplyConfiguration(new ConfigurationCategoria());
            builder.ApplyConfiguration(new ConfigurationTransacao());
            builder.ApplyConfiguration(new ConfigurationCartao());
            builder.ApplyConfiguration(new ConfigurationCompraParcelada());
            builder.ApplyConfiguration(new ConfigurationParcela());
            builder.ApplyConfiguration(new ConfigurationRecorrencia());
            builder.ApplyConfiguration(new ConfigurationOrcamento());
            builder.ApplyConfiguration(new ConfigurationMeta());
            builder.ApplyConfiguration(new ConfigurationPagamentoFatura());
            builder.ApplyConfiguration(new ConfigurationLembreteEnviado());
            builder.ApplyConfiguration(new ConfigurationTokenRecuperacaoSenha());
            builder.ApplyConfiguration(new ConfigurationTokenConfirmacaoEmail());

            base.OnModelCreating(builder);
        }
    }
}
