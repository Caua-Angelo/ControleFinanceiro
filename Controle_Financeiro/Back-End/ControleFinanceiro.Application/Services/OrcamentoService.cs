using ControleFinanceiro.Application.DTO.Orcamento;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Application.Services
{
    public class OrcamentoService : IOrcamentoService
    {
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
                "Cada categoria pode ter só um limite.");

            var categorias = (await _categorias.ListAsync(usuarioId)).ToDictionary(c => c.Id);
            var atuais = (await _orcamentos.ListarAsync(usuarioId)).ToDictionary(o => o.CategoriaId);

            // Tudo é gravado de uma vez no fim: um item inválido impede os outros.
            foreach (var limite in limites)
            {
                if (!categorias.TryGetValue(limite.CategoriaId, out var categoria))
                    throw new OperacaoInvalidaException("Categoria não encontrada.");

                if (atuais.Remove(limite.CategoriaId, out var atual))
                    atual.AlterarValor(limite.Valor);
                else
                    _orcamentos.Adicionar(new Orcamento(usuarioId, categoria, limite.Valor));
            }

            foreach (var semLimite in atuais.Values)
                _orcamentos.Excluir(semLimite);

            await _orcamentos.SalvarAsync();

            return await ListarAsync(usuarioId);
        }

        private static OrcamentoDTO ParaDTO(Orcamento orcamento) => new()
        {
            CategoriaId = orcamento.CategoriaId,
            Valor = orcamento.Valor
        };
    }
}
