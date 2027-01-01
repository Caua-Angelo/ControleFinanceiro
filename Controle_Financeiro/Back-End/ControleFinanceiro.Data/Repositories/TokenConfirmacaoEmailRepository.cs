using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Infra.Data.Repositories
{
    public class TokenConfirmacaoEmailRepository : ITokenConfirmacaoEmailRepository
    {
        private readonly ApplicationDBContext _context;

        public TokenConfirmacaoEmailRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task AddAsync(TokenConfirmacaoEmail token) => await _context.TokenConfirmacaoEmail.AddAsync(token);

        public void Remove(TokenConfirmacaoEmail token) => _context.TokenConfirmacaoEmail.Remove(token);

        public Task<TokenConfirmacaoEmail?> GetByHashAsync(string hashToken) =>
            _context.TokenConfirmacaoEmail.Include(t => t.Usuario).FirstOrDefaultAsync(t => t.HashToken == hashToken);

        public Task<int> ContarDaContaDesdeAsync(int usuarioId, DateTime desde) =>
            _context.TokenConfirmacaoEmail.CountAsync(t => t.UsuarioId == usuarioId && t.CriadoEm >= desde);

        public Task<int> ContarDesdeAsync(DateTime desde) =>
            _context.TokenConfirmacaoEmail.CountAsync(t => t.CriadoEm >= desde);

        public async Task InvalidarAnterioresAsync(TokenConfirmacaoEmail atual, DateTime agora)
        {
            var abertos = await _context.TokenConfirmacaoEmail
                .Where(t => t.UsuarioId == atual.UsuarioId && t.Id < atual.Id && t.UsadoEm == null && t.ExpiraEm > agora)
                .ToListAsync();

            foreach (var token in abertos)
                token.MarcarComoUsado(agora);
        }

        public async Task InvalidarTrocasAbertasAsync(int usuarioId, DateTime agora)
        {
            var abertos = await _context.TokenConfirmacaoEmail
                .Where(t => t.UsuarioId == usuarioId && t.NovoEmail != null && t.UsadoEm == null && t.ExpiraEm > agora)
                .ToListAsync();

            foreach (var token in abertos)
                token.MarcarComoUsado(agora);
        }

        public async Task<int> ApagarContasAbandonadasAsync(DateTime criadasAntesDe)
        {
            var abandonadas = await _context.Usuario
                // Apagar uma conta bloqueada deixaria o e-mail dela se cadastrar de novo.
                .Where(u => u.BloqueadoEm == null)
                .Where(u => u.EmailConfirmadoEm == null && u.CriadoEm != null && u.CriadoEm < criadasAntesDe)
                .Where(u => !_context.Transacao.Any(t => t.UsuarioId == u.Id)
                    && !_context.CompraParcelada.Any(c => c.UsuarioId == u.Id)
                    && !_context.Cartao.Any(c => c.UsuarioId == u.Id)
                    && !_context.Categoria.Any(c => c.UsuarioId == u.Id))
                .ToListAsync();

            _context.Usuario.RemoveRange(abandonadas);
            await _context.SaveChangesAsync();
            return abandonadas.Count;
        }

        public Task SaveAsync() => _context.SaveChangesAsync();
    }
}
