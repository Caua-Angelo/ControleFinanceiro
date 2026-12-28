using ControleFinanceiro.Application.DTO.Categoria;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Mapping;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Application.Services
{
    /// <summary>As categorias são fixas: a lista só muda por migration.</summary>
    public class CategoriaService : ICategoriaService
    {
        private static readonly HashSet<string> SempreNoFim = ["Outros", "Outras receitas", "Outros investimentos"];

        private readonly ICategoriaRepository _categoriaRepository;

        public CategoriaService(ICategoriaRepository categoriaRepository)
        {
            _categoriaRepository = categoriaRepository;
        }

        public async Task<IEnumerable<CategoriaConsultarDTO>> ListAsync() =>
            (await _categoriaRepository.ListAsync())
                .OrderBy(c => c.Finalidade)
                .ThenBy(c => SempreNoFim.Contains(c.Descricao))
                .ThenBy(c => c.Descricao, StringComparer.InvariantCultureIgnoreCase)
                .Select(c => c.ParaDTO())
                .ToList();

        public async Task<CategoriaConsultarDTO> GetByIdAsync(int id)
        {
            var categoria = await _categoriaRepository.GetByIdAsync(id);
            if (categoria == null)
                throw new NaoEncontradoException("Esta categoria não existe mais. Atualize a página.");

            return categoria.ParaDTO();
        }
    }
}
