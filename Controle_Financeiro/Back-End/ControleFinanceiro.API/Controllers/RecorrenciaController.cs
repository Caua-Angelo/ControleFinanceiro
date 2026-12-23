using ControleFinanceiro.Application.DTO.Recorrencia;
using ControleFinanceiro.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;
using System.Security.Claims;

namespace ControleFinanceiro.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/recorrencias")]
    public class RecorrenciaController : ControllerBase
    {
        private readonly IRecorrenciaService _recorrenciaService;

        public RecorrenciaController(IRecorrenciaService recorrenciaService)
        {
            _recorrenciaService = recorrenciaService;
        }

        private int UsuarioId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        [SwaggerOperation(Summary = "Lista os lançamentos recorrentes do usuário autenticado")]
        public async Task<IActionResult> Listar() =>
            Ok(await _recorrenciaService.ListarAsync(UsuarioId));

        [HttpPost]
        [SwaggerOperation(
            Summary = "Cria um lançamento recorrente",
            Description = "Repete todo mês no dia da primeira data. Os meses até hoje são lançados na hora.")]
        public async Task<IActionResult> Criar(RecorrenciaCriarDTO dto) =>
            StatusCode(StatusCodes.Status201Created, await _recorrenciaService.CriarAsync(dto, UsuarioId));

        [HttpPut("{id:int}")]
        [SwaggerOperation(Summary = "Altera os próximos lançamentos, sem mudar os já criados")]
        public async Task<IActionResult> Atualizar(int id, RecorrenciaAtualizarDTO dto) =>
            Ok(await _recorrenciaService.AtualizarAsync(id, dto, UsuarioId));

        [HttpPatch("{id:int}/pausar")]
        [SwaggerOperation(Summary = "Pausa um lançamento recorrente")]
        public async Task<IActionResult> Pausar(int id) =>
            Ok(await _recorrenciaService.PausarAsync(id, UsuarioId));

        [HttpPatch("{id:int}/retomar")]
        [SwaggerOperation(Summary = "Retoma um lançamento pausado, a partir do próximo vencimento")]
        public async Task<IActionResult> Retomar(int id) =>
            Ok(await _recorrenciaService.RetomarAsync(id, UsuarioId));

        [HttpDelete("{id:int}")]
        [SwaggerOperation(Summary = "Exclui um lançamento recorrente e mantém as transações já criadas")]
        public async Task<IActionResult> Excluir(int id)
        {
            await _recorrenciaService.ExcluirAsync(id, UsuarioId);
            return NoContent();
        }
    }
}
