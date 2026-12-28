using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.API.Seguranca;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Swashbuckle.AspNetCore.Annotations;

namespace ControleFinanceiro.API.Controllers
{
    /// <summary>Rota do link "Desligar o lembrete" do e-mail, que abre sem login.</summary>
    [ApiController]
    [Route("api/lembretes")]
    public class LembreteController : ControllerBase
    {
        private readonly ILembreteVencimentoService _service;

        public LembreteController(ILembreteVencimentoService service)
        {
            _service = service;
        }

        [HttpPost("desligar")]
        [EnableRateLimiting(LimitesAcesso.PoliticaConfirmacao)]
        [SwaggerOperation(
         Summary = "Desliga o lembrete de vencimento pelo link do e-mail",
         Description = "Não precisa de login. O código do link só serve para desligar o lembrete da conta que o recebeu.",
         OperationId = "DesligarLembrete")]
        public async Task<IActionResult> Desligar([FromBody] DesligarLembreteDTO dto)
        {
            await _service.DesligarPeloLinkAsync(dto.Codigo);
            return NoContent();
        }
    }
}
