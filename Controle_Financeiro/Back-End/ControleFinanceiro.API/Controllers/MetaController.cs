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
        [SwaggerOperation(Summary = "Lista as metas de economia do usuário autenticado")]
        public async Task<IActionResult> Listar() =>
            Ok(await _metaService.ListarAsync(UsuarioId));

        [HttpPost]
        [SwaggerOperation(Summary = "Cria uma meta de economia")]
        public async Task<IActionResult> Criar(MetaSalvarDTO dto) =>
            StatusCode(StatusCodes.Status201Created, await _metaService.CriarAsync(dto, UsuarioId));

        [HttpPut("{id:int}")]
        [SwaggerOperation(Summary = "Altera o nome, o valor e o prazo, sem mudar o total guardado")]
        public async Task<IActionResult> Alterar(int id, MetaSalvarDTO dto) =>
            Ok(await _metaService.AlterarAsync(id, dto, UsuarioId));

        [HttpPatch("{id:int}/guardar")]
        [SwaggerOperation(
            Summary = "Soma um valor ao total guardado",
            Description = "Não cria transação e não muda o saldo.")]
        public async Task<IActionResult> Guardar(int id, MetaMovimentoDTO dto) =>
            Ok(await _metaService.GuardarAsync(id, dto.Valor, UsuarioId));

        [HttpPatch("{id:int}/retirar")]
        [SwaggerOperation(
            Summary = "Tira um valor do total guardado",
            Description = "Não cria transação e não muda o saldo.")]
        public async Task<IActionResult> Retirar(int id, MetaMovimentoDTO dto) =>
            Ok(await _metaService.RetirarAsync(id, dto.Valor, UsuarioId));

        [HttpDelete("{id:int}")]
        [SwaggerOperation(Summary = "Exclui uma meta, sem mexer nas transações")]
        public async Task<IActionResult> Excluir(int id)
        {
            await _metaService.ExcluirAsync(id, UsuarioId);
            return NoContent();
        }
    }
}
