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

        public Task<List<ContaResumo>> ListarContasAsync(CancellationToken cancellationToken = default) =>
            _context.Usuario
                // No Postgres, as datas vazias viriam primeiro.
                .OrderBy(u => u.CriadoEm == null)
                .ThenByDescending(u => u.CriadoEm)
                .ThenByDescending(u => u.Id)
                .Select(u => new ContaResumo(
                    u.Id, u.Nome, u.Email, u.CriadoEm,
                    u.EmailConfirmadoEm != null,
                    u.HashSenha != null && u.HashSenha != "",
                    u.GoogleId != null,
                    u.Transacao.Count(),
                    u.BloqueadoEm != null,
                    u.UltimoAcesso))
                .ToListAsync(cancellationToken);

        public async Task<Usuario?> GetByIdAsync(int id)
        {
            return await _context.Usuario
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

        public async Task ExcluirComTudoAsync(Usuario usuario)
        {
            var id = usuario.Id;
            // O banco em memória dos testes não tem transação.
            await using var transacao = _context.Database.IsRelational() ? await _context.Database.BeginTransactionAsync() : null;

            // Cartão e compra não são apagados junto com a conta pelo banco; o EF põe as exclusões na ordem certa.
            _context.Transacao.RemoveRange(await _context.Transacao.Where(t => t.UsuarioId == id).ToListAsync());
            _context.CompraParcelada.RemoveRange(await _context.CompraParcelada.Include(c => c.Parcelas).Where(c => c.UsuarioId == id).ToListAsync());
            _context.Recorrencia.RemoveRange(await _context.Recorrencia.Where(r => r.UsuarioId == id).ToListAsync());
            _context.PagamentoFatura.RemoveRange(await _context.PagamentoFatura.Where(p => p.UsuarioId == id).ToListAsync());
            _context.LembreteEnviado.RemoveRange(await _context.LembreteEnviado.Where(l => l.UsuarioId == id).ToListAsync());
            _context.Cartao.RemoveRange(await _context.Cartao.Where(c => c.UsuarioId == id).ToListAsync());
            _context.Usuario.Remove(usuario);
            await _context.SaveChangesAsync();

            if (transacao is null)
                return;

            // Guarda as categorias de antes da lista fixa e não tem ligação com a conta.
            await _context.Database.ExecuteSqlAsync($"""DELETE FROM public."CategoriaAntiga" WHERE "UsuarioId" = {id}""");
            await transacao.CommitAsync();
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
                ConstraintName: "IX_Usuario_Email" or "IX_Usuario_GoogleId"
            })
            {
                // Dois cadastros iguais no mesmo instante passam pela conferência; quem recusa o segundo é o banco.
                throw new OperacaoInvalidaException("Já existe uma conta com este e-mail. Entre nela ou use outro.", ex);
            }
        }
        public async Task<Usuario?> GetByEmailAsync(string email)
        {
            var emailNormalizado = Usuario.NormalizarEmail(email);

            // Minúsculas também na coluna, para achar contas antigas gravadas com maiúsculas.
            // Se houver contas repetidas, vale sempre a mais antiga.
            return await _context.Usuario
                .AsNoTracking()
                .OrderBy(u => u.Id)
                .FirstOrDefaultAsync(u => u.Email.ToLower() == emailNormalizado);
        }
    
        public async Task<Usuario?> GetByGoogleIdAsync(string googleId)
        {
            return await _context.Usuario
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.GoogleId == googleId);
        }

        public async Task<SessaoUsuario?> GetSessaoAsync(int id)
        {
            return await _context.Usuario
                .Where(u => u.Id == id)
                .Select(u => new SessaoUsuario(u.VersaoSessao, u.EmailConfirmadoEm != null, u.BloqueadoEm != null, u.UltimoAcesso))
                .FirstOrDefaultAsync();
        }

        public async Task RegistrarAcessoAsync(int id, DateOnly dia)
        {
            if (_context.Database.IsRelational())
            {
                await _context.Usuario
                    .Where(u => u.Id == id && (u.UltimoAcesso == null || u.UltimoAcesso < dia))
                    .ExecuteUpdateAsync(mudar => mudar.SetProperty(u => u.UltimoAcesso, dia));
                return;
            }

            // O banco em memória dos testes não tem esse comando. Como ele, não deixa a conta no contexto.
            if (await GetByIdTrackedAsync(id) is { } usuario)
            {
                usuario.RegistrarAcesso(dia);
                await _context.SaveChangesAsync();
                _context.Entry(usuario).State = EntityState.Detached;
            }
        }
    }
}
