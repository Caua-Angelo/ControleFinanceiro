using ControleFinanceiro.Application.DTO.Meta;
using ControleFinanceiro.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;
using System.Security.Claims;

namespace ControleFinanceiro.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/metas")]
    public class MetaController : ControllerBase
    {
        private readonly IMetaService _metaService;

        public MetaController(IMetaService metaService)
        {
            _metaService = metaService;
        }

        private int UsuarioId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        [SwaggerOperation(Summary = "Lista as metas de economia do usuário autenticado, na ordem em que a sobra enche cada uma")]
        public async Task<IActionResult> Listar() =>
            Ok(await _metaService.ListarAsync(UsuarioId));

        [HttpPost]
        [SwaggerOperation(Summary = "Cria uma meta de economia")]
        public async Task<IActionResult> Criar(MetaSalvarDTO dto) =>
            StatusCode(StatusCodes.Status201Created, await _metaService.CriarAsync(dto, UsuarioId));

        [HttpPut("{id:int}")]
        [SwaggerOperation(Summary = "Altera uma meta e, se pedido, a posição dela na ordem")]
        public async Task<IActionResult> Alterar(int id, MetaSalvarDTO dto) =>
            Ok(await _metaService.AlterarAsync(id, dto, UsuarioId));

        [HttpDelete("{id:int}")]
        [SwaggerOperation(Summary = "Exclui uma meta, sem mexer nas transações")]
        public async Task<IActionResult> Excluir(int id)
        {
            await _metaService.ExcluirAsync(id, UsuarioId);
            return NoContent();
        }
    }
}
