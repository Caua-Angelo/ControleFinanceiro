using ControleFinanceiro.API.Seguranca;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace ControleFinanceiro.API.Controllers
{
    [Authorize]
    [SomenteDono]
    [ApiController]
    [Route("api/versao")]
    public class VersaoController : ControllerBase
    {
        private readonly IConfiguration _config;

        public VersaoController(IConfiguration config)
        {
            _config = config;
        }

        // GET /api/versao
        [HttpGet]
        [SwaggerOperation(
            Summary = "Informa o commit que está rodando na API",
            Description = "Só responde à conta de Admin:Email. Para as outras, e sem essa configuração, responde 404.",
            OperationId = "ConsultarVersao")]
        public IActionResult Get()
        {
            Response.Headers.CacheControl = "no-store";

            // O Render preenche RENDER_GIT_COMMIT sozinho. Fora dele, o commit fica nulo.
            return Ok(new { commit = _config["RENDER_GIT_COMMIT"] });
        }
    }
}
