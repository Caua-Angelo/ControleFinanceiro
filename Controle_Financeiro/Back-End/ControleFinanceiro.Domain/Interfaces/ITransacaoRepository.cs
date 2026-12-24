using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    public interface ITransacaoRepository
    {
        Task<IEnumerable<Transacao>> ListAsync();
        Task<Transacao?> GetByIdAsync(int id);

        Task<IEnumerable<Transacao>> ListByUserAsync(int usuarioId);
        Task<IEnumerable<Transacao>> ListByCategoryAsync(int categoriaId);

        Task<int> ContarAsync(int usuarioId);

        /// <summary>Dos identificadores informados, os que já foram importados nesta conta.</summary>
        Task<List<string>> ListarImportadosAsync(int usuarioId, IReadOnlyCollection<string> identificadores);

        /// <summary>Grava todas as transações do extrato ou nenhuma.</summary>
        Task ImportarAsync(IEnumerable<Transacao> transacoes);

        Task AddAsync(Transacao transacao);
        Task UpdateAsync(Transacao transacao);
        Task DeleteAsync(Transacao transacao);

        Task SaveAsync();
    }
}
