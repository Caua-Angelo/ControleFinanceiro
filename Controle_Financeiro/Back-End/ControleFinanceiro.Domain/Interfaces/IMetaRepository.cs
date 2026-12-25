using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    public interface IMetaRepository
    {
        /// <summary>As metas da conta, na ordem em que a sobra enche cada uma.</summary>
        Task<List<Meta>> ListarAsync(int usuarioId);

        void Adicionar(Meta meta);
        void Excluir(Meta meta);

        /// <summary>Devolve falso, sem gravar nada, quando outra chamada excluiu uma das metas depois da leitura.</summary>
        Task<bool> SalvarAsync();
    }
}
