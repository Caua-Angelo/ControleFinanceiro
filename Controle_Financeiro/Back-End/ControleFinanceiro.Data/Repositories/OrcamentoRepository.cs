using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Infra.Data.Repositories
{
    public class OrcamentoRepository : IOrcamentoRepository
    {
        private readonly ApplicationDBContext _context;

        public OrcamentoRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public Task<List<Orcamento>> ListarAsync(int usuarioId) =>
            _context.Orcamento
                .Where(o => o.UsuarioId == usuarioId)
                .OrderBy(o => o.CategoriaId)
                .ToListAsync();

        public void Adicionar(Orcamento orcamento) => _context.Orcamento.Add(orcamento);

        public void Excluir(Orcamento orcamento) => _context.Orcamento.Remove(orcamento);

        public async Task SalvarAsync()
        {
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
            {
                // Outra gravação ao mesmo tempo já criou, tirou o limite ou excluiu a categoria.
                throw new OperacaoInvalidaException("Os limites mudaram em outra aba ou aparelho. Atualize a página e tente de novo.", ex);
            }
        }
    }
}
