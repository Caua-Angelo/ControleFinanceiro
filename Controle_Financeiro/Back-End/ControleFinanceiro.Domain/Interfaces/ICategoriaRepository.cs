using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    public interface ICategoriaRepository
    {
        Task<IEnumerable<Categoria>> ListAsync(int usuarioId);
        Task<Categoria?> GetByIdAsync(int id, int usuarioId);

        /// <summary>Só as categorias da própria conta; as globais não contam.</summary>
        Task<int> ContarAsync(int usuarioId);
        Task<bool> PossuiTransacoesAsync(int id);

        Task AddAsync(Categoria categoria);
        Task DeleteAsync(Categoria categoria);

        Task SaveAsync();
    }
}
