using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Infra.Data.Repositories
{
    public class UsuarioRepository : IUsuarioRepository
    {
        private readonly ApplicationDBContext _context;

        public UsuarioRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Usuario>> ListAsync()
        {
            return await _context.Usuario
                .Include(u => u.Transacao)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<Usuario?> GetByIdAsync(int id)
        {
            return await _context.Usuario
                .Include(u => u.Transacao) 
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.Id == id);
        }

        public async Task AddAsync(Usuario usuario)
        {
            await _context.Usuario.AddAsync(usuario);
        }

        public async Task<Usuario?> GetByIdTrackedAsync(int id)
        {
            return await _context.Usuario
                .FirstOrDefaultAsync(u => u.Id == id);
        }

        public Task UpdateAsync(Usuario usuario)
        {
            _context.Usuario.Update(usuario);
            return Task.CompletedTask;
        }

        public Task DeleteAsync(Usuario usuario)
        {
            _context.Usuario.Remove(usuario);
            return Task.CompletedTask;
        }

        public async Task SaveAsync()
        {
            await _context.SaveChangesAsync();
        }
        public async Task<Usuario?> GetByEmailAsync(string email)
        {
            var emailNormalizado = Usuario.NormalizarEmail(email);

            // Minúsculas também na coluna, para achar contas antigas gravadas com maiúsculas.
            // Se houver contas repetidas, vale sempre a mais antiga.
            return await _context.Usuario
                .Include(u => u.Transacao)
                .AsNoTracking()
                .OrderBy(u => u.Id)
                .FirstOrDefaultAsync(u => u.Email.ToLower() == emailNormalizado);
        }
    
        public async Task<int?> GetVersaoSessaoAsync(int id)
        {
            return await _context.Usuario
                .Where(u => u.Id == id)
                .Select(u => (int?)u.VersaoSessao)
                .FirstOrDefaultAsync();
        }
    }
}
