using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Infra.Data.Repositories
{
    public class TokenRecuperacaoSenhaRepository : ITokenRecuperacaoSenhaRepository
    {
        private readonly ApplicationDBContext _context;

        public TokenRecuperacaoSenhaRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task AddAsync(TokenRecuperacaoSenha token)
        {
            await _context.TokenRecuperacaoSenha.AddAsync(token);
        }

        public async Task<TokenRecuperacaoSenha?> GetByHashAsync(string hashToken)
        {
            return await _context.TokenRecuperacaoSenha
                .Include(t => t.Usuario)
                .FirstOrDefaultAsync(t => t.HashToken == hashToken);
        }

        public async Task<int> ContarDesdeAsync(int usuarioId, DateTime desde)
        {
            return await _context.TokenRecuperacaoSenha
                .CountAsync(t => t.UsuarioId == usuarioId && t.CriadoEm >= desde);
        }

        public async Task InvalidarAbertosAsync(int usuarioId, DateTime agora)
        {
            var abertos = await _context.TokenRecuperacaoSenha
                .Where(t => t.UsuarioId == usuarioId && t.UsadoEm == null && t.ExpiraEm > agora)
                .ToListAsync();

            foreach (var token in abertos)
                token.MarcarComoUsado(agora);
        }

        public async Task SaveAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
