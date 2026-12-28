
using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    public interface ICartaoRepository
    {
        Task<IEnumerable<Cartao>> ListAsync(int usuarioId);
        Task<Cartao?> GetByIdAsync(int id, int usuarioId);

        Task<int> ContarAsync(int usuarioId);

        /// <summary>Compra à vista ou parcelada: com qualquer uma, o cartão não pode ser excluído.</summary>
        Task<bool> TemComprasAsync(int id);

        Task AddAsync(Cartao cartao);
        Task DeleteAsync(Cartao cartao);

        Task SaveAsync();
    }
}
