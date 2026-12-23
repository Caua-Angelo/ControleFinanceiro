using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    public interface IOrcamentoRepository
    {
        Task<List<Orcamento>> ListarAsync(int usuarioId);

        void Adicionar(Orcamento orcamento);
        void Excluir(Orcamento orcamento);

        Task SalvarAsync();
    }
}
