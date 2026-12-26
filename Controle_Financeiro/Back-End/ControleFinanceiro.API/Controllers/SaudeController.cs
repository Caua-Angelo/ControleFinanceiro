using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace ControleFinanceiro.API.Controllers
{
    /// <summary>
    /// O Render desliga a API depois de 15 minutos sem uso. O Supabase chama este endereço para isso não acontecer
    /// (Migrations/Scripts/ManterApiAcordada.sql).
    /// </summary>
    [AllowAnonymous]
    [ApiController]
    [Route("api/saude")]
    public class SaudeController : ControllerBase
    {
        // GET /api/saude
        [HttpGet]
        [SwaggerOperation(
            Summary = "Informa que a API está ligada",
            Description = "Não pede login e não consulta o banco.",
            OperationId = "ConsultarSaude")]
        public IActionResult Get() => NoContent();
    }
}
