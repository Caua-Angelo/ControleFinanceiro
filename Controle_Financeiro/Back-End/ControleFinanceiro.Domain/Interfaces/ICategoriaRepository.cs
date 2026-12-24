using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    /// <summary>Só as categorias fixas, que valem para todas as contas.</summary>
    public interface ICategoriaRepository
    {
        Task<IEnumerable<Categoria>> ListAsync();
        Task<Categoria?> GetByIdAsync(int id);
    }
}
