using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Infra.Data.Repositories
{
    public class PagamentoFaturaRepository : IPagamentoFaturaRepository
    {
        private readonly ApplicationDBContext _context;

        public PagamentoFaturaRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public Task<List<PagamentoFatura>> ListarAsync(int usuarioId) =>
            _context.PagamentoFatura
                .AsNoTracking()
                .Where(p => p.UsuarioId == usuarioId)
                .OrderBy(p => p.Data)
                .ThenBy(p => p.Id)
                .ToListAsync();

        public Task<PagamentoFatura?> ObterAsync(int id, int usuarioId) =>
            _context.PagamentoFatura.FirstOrDefaultAsync(p => p.Id == id && p.UsuarioId == usuarioId);

        public Task<int> ContarAsync(int usuarioId) =>
            _context.PagamentoFatura.CountAsync(p => p.UsuarioId == usuarioId);

        public void Adicionar(PagamentoFatura pagamento) => _context.PagamentoFatura.Add(pagamento);

        public void Excluir(PagamentoFatura pagamento) => _context.PagamentoFatura.Remove(pagamento);

        public async Task ExcluirDoCartaoAsync(int cartaoId) =>
            _context.PagamentoFatura.RemoveRange(await _context.PagamentoFatura.Where(p => p.CartaoId == cartaoId).ToListAsync());

        public Task SalvarAsync() => _context.SaveChangesAsync();
    }
}
