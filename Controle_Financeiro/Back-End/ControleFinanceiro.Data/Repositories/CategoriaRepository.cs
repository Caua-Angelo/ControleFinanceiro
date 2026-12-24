using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Infra.Data.Repositories
{
    public class CategoriaRepository : ICategoriaRepository
    {
        private readonly ApplicationDBContext _context;

        public CategoriaRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Categoria>> ListAsync() =>
            await Fixas.AsNoTracking().ToListAsync();

        public Task<Categoria?> GetByIdAsync(int id) =>
            Fixas.FirstOrDefaultAsync(c => c.Id == id);

        private IQueryable<Categoria> Fixas => _context.Set<Categoria>().Where(c => c.UsuarioId == null);
    }
}
