using ControleFinanceiro.Application.DTO.PagamentoFatura;
using ControleFinanceiro.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;
using System.Security.Claims;

namespace ControleFinanceiro.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/pagamentos-fatura")]
    public class PagamentoFaturaController : ControllerBase
    {
        private readonly IPagamentoFaturaService _service;

        public PagamentoFaturaController(IPagamentoFaturaService service)
        {
            _service = service;
        }

        private int UsuarioId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        [SwaggerOperation(Summary = "Lista os pagamentos de fatura de todos os cartões do usuário autenticado")]
        public async Task<IActionResult> Listar() =>
            Ok(await _service.ListarAsync(UsuarioId));

        [HttpPost]
        [SwaggerOperation(Summary = "Registra que a pessoa pagou uma fatura, inteira ou uma parte; não cria despesa")]
        public async Task<IActionResult> Registrar(PagamentoFaturaIncluirDTO dto) =>
            StatusCode(StatusCodes.Status201Created, await _service.RegistrarAsync(dto, UsuarioId));

        [HttpDelete("{id:int}")]
        [SwaggerOperation(Summary = "Exclui um pagamento de fatura registrado por engano")]
        public async Task<IActionResult> Excluir(int id)
        {
            await _service.ExcluirAsync(id, UsuarioId);
            return NoContent();
        }
    }
}
