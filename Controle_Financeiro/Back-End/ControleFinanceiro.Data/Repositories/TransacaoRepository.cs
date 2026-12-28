using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace ControleFinanceiro.Infra.Data.Repositories
{
    public class TransacaoRepository : ITransacaoRepository
    {
        private readonly ApplicationDBContext _context;

        public TransacaoRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Transacao>> ListAsync()
        {
            return await _context.Set<Transacao>()
                .Include(t => t.Usuario)
                .Include(t => t.Categoria)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<Transacao?> GetByIdAsync(int id)
        {
            return await _context.Set<Transacao>()
                .Include(t => t.Usuario)
                .Include(t => t.Categoria)
                .Include(t => t.Cartao)
                .FirstOrDefaultAsync(t => t.Id == id);
        }

        public async Task<IEnumerable<Transacao>> ListByUserAsync(int usuarioId)
        {
            return await _context.Set<Transacao>()
                .Include(t => t.Categoria)
                .Include(t => t.Cartao)
                .Where(t => t.UsuarioId == usuarioId)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<IEnumerable<Transacao>> ListByCategoryAsync(int categoriaId)
        {
            return await _context.Set<Transacao>()
                .Include(t => t.Usuario)
                .Where(t => t.CategoriaId == categoriaId)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<int> ContarAsync(int usuarioId)
        {
            return await _context.Set<Transacao>().CountAsync(x => x.UsuarioId == usuarioId);
        }

        public Task<List<string>> ListarImportadosAsync(int usuarioId, IReadOnlyCollection<string> identificadores) =>
            _context.Transacao
                .Where(t => t.UsuarioId == usuarioId
                    && t.IdentificadorImportacao != null
                    && identificadores.Contains(t.IdentificadorImportacao))
                .Select(t => t.IdentificadorImportacao!)
                .ToListAsync();

        public async Task ImportarAsync(IEnumerable<Transacao> transacoes)
        {
            _context.Transacao.AddRange(transacoes);
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex) when (ex.InnerException is PostgresException
            {
                SqlState: PostgresErrorCodes.UniqueViolation,
                ConstraintName: "IX_Transacao_UsuarioId_IdentificadorImportacao"
            })
            {
                // Dois pedidos iguais no mesmo instante passam pela conferência; quem recusa o segundo é o banco.
                throw new OperacaoInvalidaException("Este extrato acabou de ser importado. Atualize a página.", ex);
            }
        }

        public Task<List<Transacao>> ListarPorIdsAsync(IReadOnlyCollection<int> ids) =>
            _context.Set<Transacao>()
                .Include(t => t.Usuario)
                .Include(t => t.Categoria)
                .Include(t => t.Cartao)
                .Where(t => ids.Contains(t.Id))
                .ToListAsync();

        public async Task AddAsync(Transacao transacao)
        {
            if (_context.Entry(transacao.Usuario).State == EntityState.Detached)
                _context.Entry(transacao.Usuario).State = EntityState.Unchanged;

            if (_context.Entry(transacao.Categoria).State == EntityState.Detached)
                _context.Entry(transacao.Categoria).State = EntityState.Unchanged;

            if (transacao.Cartao != null &&
                _context.Entry(transacao.Cartao).State == EntityState.Detached)
            {
                _context.Entry(transacao.Cartao).State = EntityState.Unchanged;
            }

            if (transacao.Cartao is not null &&
    _context.Entry(transacao.Cartao).State == EntityState.Detached)
            {
                _context.Entry(transacao.Cartao).State = EntityState.Unchanged;
            }

            await _context.Set<Transacao>().AddAsync(transacao);
        }

        public Task UpdateAsync(Transacao transacao)
        {
            _context.Set<Transacao>().Update(transacao);
            return Task.CompletedTask;
        }

        public Task DeleteAsync(Transacao transacao)
        {
            _context.Set<Transacao>().Remove(transacao);
            return Task.CompletedTask;
        }

        public Task DeleteRangeAsync(IEnumerable<Transacao> transacoes)
        {
            _context.Set<Transacao>().RemoveRange(transacoes);
            return Task.CompletedTask;
        }

        public async Task SaveAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
