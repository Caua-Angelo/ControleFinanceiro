using ControleFinanceiro.Application.DTO.Cotacao;
using ControleFinanceiro.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace ControleFinanceiro.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/cotacoes")]
    public class CotacaoController : ControllerBase
    {
        private readonly ICotacaoService _cotacaoService;

        public CotacaoController(ICotacaoService cotacaoService)
        {
            _cotacaoService = cotacaoService;
        }

        [HttpGet]
        [SwaggerOperation(Summary = "Lista o último preço de todos os ativos da B3, para o pedido não dizer quais a pessoa tem")]
        public async Task<ActionResult<CotacoesDTO>> Listar()
        {
            Response.Headers.CacheControl = "private, max-age=600";
            return Ok(await _cotacaoService.ListarAsync());
        }

        /// <summary>Aberta, porque a imagem da página não manda o login. Não diz nada sobre a conta.</summary>
        [AllowAnonymous]
        [HttpGet("logos/{codigo}")]
        [SwaggerOperation(Summary = "Logo da empresa de um ativo, em SVG")]
        public async Task<IActionResult> Logo(string codigo)
        {
            var logo = await _cotacaoService.ObterLogoAsync(codigo);
            if (logo == null) return NotFound();

            // O SVG vem de fora: aberto direto, não pode rodar script nem carregar nada.
            Response.Headers.ContentSecurityPolicy = "default-src 'none'; style-src 'unsafe-inline'; sandbox; frame-ancestors 'none'";
            Response.Headers.CacheControl = "public, max-age=604800";
            return File(logo, "image/svg+xml");
        }
    }
}
