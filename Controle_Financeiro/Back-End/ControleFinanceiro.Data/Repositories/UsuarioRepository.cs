using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;
using Npgsql;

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
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex) when (ex.InnerException is PostgresException
            {
                SqlState: PostgresErrorCodes.UniqueViolation,
                ConstraintName: "IX_Usuario_Email"
            })
            {
                // Dois cadastros iguais no mesmo instante passam pela conferência; quem recusa o segundo é o banco.
                throw new OperacaoInvalidaException("E-mail já cadastrado.", ex);
            }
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
    
        public async Task<SessaoUsuario?> GetSessaoAsync(int id)
        {
            return await _context.Usuario
                .Where(u => u.Id == id)
                .Select(u => new SessaoUsuario(u.VersaoSessao, u.EmailConfirmadoEm != null))
                .FirstOrDefaultAsync();
        }
    }
}
