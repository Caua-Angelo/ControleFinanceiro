using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    public interface IPagamentoFaturaRepository
    {
        /// <summary>Todos os pagamentos de fatura da conta, do mais antigo ao mais novo.</summary>
        Task<List<PagamentoFatura>> ListarAsync(int usuarioId);

        Task<PagamentoFatura?> ObterAsync(int id, int usuarioId);

        Task<int> ContarAsync(int usuarioId);

        void Adicionar(PagamentoFatura pagamento);
        void Excluir(PagamentoFatura pagamento);

        /// <summary>Marca para exclusão os pagamentos do cartão; grava junto com o próximo SaveChanges.</summary>
        Task ExcluirDoCartaoAsync(int cartaoId);

        Task SalvarAsync();
    }
}
