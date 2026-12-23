using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    public interface IRecorrenciaRepository
    {
        Task<List<Recorrencia>> ListarAsync(int usuarioId);
        Task<Recorrencia?> BuscarAsync(int id);
        Task<List<int>> ListarVencidasAsync(int usuarioId, DateOnly hoje);
        Task<int> ContarAsync(int usuarioId);
        Task<bool> UsaCategoriaAsync(int categoriaId);
        Task<bool> UsaCartaoAsync(int cartaoId);

        void Adicionar(Recorrencia recorrencia);
        void Adicionar(IEnumerable<Transacao> transacoes);
        void Excluir(Recorrencia recorrencia);

        Task SalvarAsync();

        /// <summary>Grava os lançamentos junto com a próxima data. Devolve falso se outra chamada já lançou.</summary>
        Task<bool> SalvarLancamentosAsync();

        /// <summary>Esquece o que foi montado e não foi gravado.</summary>
        void Descartar();
    }
}
