using ControleFinanceiro.Application.DTO.Categoria;
using ControleFinanceiro.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace ControleFinanceiro.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/categorias")]
    public class CategoriaController : ControllerBase
    {
        private readonly ICategoriaService _categoriaService;

        public CategoriaController(ICategoriaService categoriaService)
        {
            _categoriaService = categoriaService;
        }

        // GET /api/categorias
        [HttpGet]
        [SwaggerOperation(
            Summary = "Lista as categorias do app, iguais para todas as contas",
            OperationId = "ListarCategorias")]
        public async Task<ActionResult<IEnumerable<CategoriaConsultarDTO>>> Get()
        {
            var categorias = await _categoriaService.ListAsync();
            return Ok(categorias);
        }

        // GET /api/categorias/{id}
        [HttpGet("{id:int}")]
        [SwaggerOperation(
            Summary = "Consulta uma categoria por ID",
            OperationId = "ConsultarCategoriaPorId")]
        public async Task<ActionResult<CategoriaConsultarDTO>> GetById(int id)
        {
            var categoria = await _categoriaService.GetByIdAsync(id);
            return Ok(categoria);
        }
    }
}
