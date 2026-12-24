using ControleFinanceiro.Application.DTO.Categoria;

namespace ControleFinanceiro.Application.Interfaces
{
    public interface ICategoriaService
    {
        /// <summary>Em ordem alfabética, com "Outros" no fim de cada tipo.</summary>
        Task<IEnumerable<CategoriaConsultarDTO>> ListAsync();
        Task<CategoriaConsultarDTO> GetByIdAsync(int id);
    }
}
