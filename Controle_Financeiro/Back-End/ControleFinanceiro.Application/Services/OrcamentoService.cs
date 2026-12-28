using ControleFinanceiro.Application.DTO.Orcamento;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Application.Services
{
    public class OrcamentoService : IOrcamentoService
    {
        /// <summary>Chave do limite do total, que não tem categoria. Nenhuma categoria tem Id 0.</summary>
        private const int Total = 0;

        private readonly IOrcamentoRepository _orcamentos;
        private readonly ICategoriaRepository _categorias;

        public OrcamentoService(IOrcamentoRepository orcamentos, ICategoriaRepository categorias)
        {
            _orcamentos = orcamentos;
            _categorias = categorias;
        }

        public async Task<IEnumerable<OrcamentoDTO>> ListarAsync(int usuarioId) =>
            (await _orcamentos.ListarAsync(usuarioId)).Select(ParaDTO).ToList();

        public async Task<IEnumerable<OrcamentoDTO>> DefinirAsync(IReadOnlyCollection<OrcamentoDTO> limites, int usuarioId)
        {
            DomainExceptionValidation.When(limites.DistinctBy(l => l.CategoriaId).Count() != limites.Count,
                "Cada categoria, e o total, pode ter só um limite.");

            var categorias = (await _categorias.ListAsync()).ToDictionary(c => c.Id);
            var atuais = (await _orcamentos.ListarAsync(usuarioId)).ToDictionary(o => o.CategoriaId ?? Total);

            // Tudo é gravado de uma vez no fim: um item inválido impede os outros.
            foreach (var limite in limites)
            {
                Categoria? categoria = null;
                if (limite.CategoriaId is int categoriaId && !categorias.TryGetValue(categoriaId, out categoria))
                    throw new OperacaoInvalidaException("Esta categoria não existe mais. Atualize a página.");

                if (atuais.Remove(limite.CategoriaId ?? Total, out var atual))
                    atual.Alterar(limite.Valor, limite.Percentual);
                else
                    _orcamentos.Adicionar(new Orcamento(usuarioId, categoria, limite.Valor, limite.Percentual));
            }

            foreach (var semLimite in atuais.Values)
                _orcamentos.Excluir(semLimite);

            await _orcamentos.SalvarAsync();

            return await ListarAsync(usuarioId);
        }

        private static OrcamentoDTO ParaDTO(Orcamento orcamento) => new()
        {
            CategoriaId = orcamento.CategoriaId,
            Valor = orcamento.Valor,
            Percentual = orcamento.Percentual
        };
    }
}
