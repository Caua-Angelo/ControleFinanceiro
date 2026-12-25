using ControleFinanceiro.Application.DTO.Orcamento;
using ControleFinanceiro.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;
using System.Security.Claims;

namespace ControleFinanceiro.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/orcamentos")]
    public class OrcamentoController : ControllerBase
    {
        private readonly IOrcamentoService _orcamentoService;

        public OrcamentoController(IOrcamentoService orcamentoService)
        {
            _orcamentoService = orcamentoService;
        }

        private int UsuarioId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        [SwaggerOperation(Summary = "Lista os limites por mês do total de gastos e das categorias de despesa")]
        public async Task<IActionResult> Listar() =>
            Ok(await _orcamentoService.ListarAsync(UsuarioId));

        [HttpPut]
        [SwaggerOperation(
            Summary = "Define os limites da conta",
            Description = "Recebe a lista inteira. Cada limite é em reais ou em % da receita; sem categoria, é o do total. O que não vier fica sem limite.")]
        public async Task<IActionResult> Definir(List<OrcamentoDTO> limites) =>
            Ok(await _orcamentoService.DefinirAsync(limites, UsuarioId));
    }
}
