using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    public interface IMetaRepository
    {
        Task<List<Meta>> ListarAsync(int usuarioId);
        Task<Meta?> BuscarAsync(int id, int usuarioId);
        Task<int> ContarAsync(int usuarioId);

        void Adicionar(Meta meta);
        void Excluir(Meta meta);

        /// <summary>
        /// Devolve falso, sem gravar nada, quando outra chamada mudou a meta depois da leitura.
        /// A próxima busca lê o valor atual do banco.
        /// </summary>
        Task<bool> SalvarAsync();
    }
}
