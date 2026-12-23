using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Infra.Data.Repositories
{
    public class RecorrenciaRepository : IRecorrenciaRepository
    {
        private readonly ApplicationDBContext _context;

        public RecorrenciaRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public Task<List<Recorrencia>> ListarAsync(int usuarioId) =>
            _context.Recorrencia
                .Include(r => r.Categoria)
                .Include(r => r.Cartao)
                .Where(r => r.UsuarioId == usuarioId)
                .AsNoTracking()
                .ToListAsync();

        public Task<Recorrencia?> BuscarAsync(int id) =>
            _context.Recorrencia
                .Include(r => r.Usuario)
                .Include(r => r.Categoria)
                .Include(r => r.Cartao)
                .FirstOrDefaultAsync(r => r.Id == id);

        public Task<List<int>> ListarVencidasAsync(int usuarioId, DateOnly hoje) =>
            _context.Recorrencia
                .Where(r => r.UsuarioId == usuarioId && !r.Pausada && r.ProximaData <= hoje
                    && (r.MesFinal == null || r.ProximaData < r.MesFinal.Value.AddMonths(1)))
                .OrderBy(r => r.Id)
                .Select(r => r.Id)
                .ToListAsync();

        public Task<int> ContarAsync(int usuarioId) =>
            _context.Recorrencia.CountAsync(r => r.UsuarioId == usuarioId);

        public Task<bool> UsaCategoriaAsync(int categoriaId) =>
            _context.Recorrencia.AnyAsync(r => r.CategoriaId == categoriaId);

        public Task<bool> UsaCartaoAsync(int cartaoId) =>
            _context.Recorrencia.AnyAsync(r => r.CartaoId == cartaoId);

        public void Adicionar(Recorrencia recorrencia) => _context.Recorrencia.Add(recorrencia);

        public void Adicionar(IEnumerable<Transacao> transacoes) => _context.Transacao.AddRange(transacoes);

        public void Excluir(Recorrencia recorrencia) => _context.Recorrencia.Remove(recorrencia);

        public async Task SalvarAsync()
        {
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException ex)
            {
                throw new OperacaoInvalidaException("Este lançamento acabou de mudar. Atualize a página e tente de novo.", ex);
            }
        }

        public async Task<bool> SalvarLancamentosAsync()
        {
            try
            {
                await _context.SaveChangesAsync();
                return true;
            }
            catch (DbUpdateConcurrencyException)
            {
                return false;
            }
        }

        public void Descartar() => _context.ChangeTracker.Clear();
    }
}
