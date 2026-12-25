using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Infra.Data.Repositories
{
    public class MetaRepository : IMetaRepository
    {
        private readonly ApplicationDBContext _context;

        public MetaRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public Task<List<Meta>> ListarAsync(int usuarioId) =>
            _context.Meta
                .Where(m => m.UsuarioId == usuarioId)
                .OrderBy(m => m.Ordem)
                .ThenBy(m => m.Id)
                .ToListAsync();

        public void Adicionar(Meta meta) => _context.Meta.Add(meta);

        public void Excluir(Meta meta) => _context.Meta.Remove(meta);

        public async Task<bool> SalvarAsync()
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
    }
}
