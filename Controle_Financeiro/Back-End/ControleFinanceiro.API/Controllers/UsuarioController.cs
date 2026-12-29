using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.API.Seguranca;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.RateLimiting;
using Swashbuckle.AspNetCore.Annotations;

namespace ControleFinanceiro.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/usuarios")]
    public class UsuarioController : ControllerBase
    {
        private readonly IUsuarioService _usuarioService;
        private readonly IConfirmacaoEmailService _confirmacaoEmailService;

        public UsuarioController(IUsuarioService usuarioService, IConfirmacaoEmailService confirmacaoEmailService)
        {
            _usuarioService = usuarioService;
            _confirmacaoEmailService = confirmacaoEmailService;
        }

        [HttpGet("me")]
        [PermiteEmailNaoConfirmado]
        [SwaggerOperation(
        Summary = "Obtém os dados do usuário autenticado",
        Description = "Retorna as informações do usuário atualmente logado com base no token JWT.",
        OperationId = "ObterUsuarioLogado")]
        public async Task<ActionResult<UsuarioConsultarDTO>> GetMe()
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized();

            var userId = int.Parse(userIdClaim.Value);

            var usuario = await _usuarioService.GetByIdAsync(userId);
            usuario.EmailConfirmado = !User.HasClaim(c => c.Type == EmailNaoConfirmado.Claim);
            return Ok(usuario);
        }


        [HttpPut("me")]
        [SwaggerOperation(
         Summary = "Atualiza os dados do usuário autenticado",
         Description = "Permite atualizar nome e data de nascimento do usuário logado. O e-mail não é alterado por este endpoint.",
         OperationId = "AtualizarUsuarioLogado")]
        public async Task<ActionResult<UsuarioConsultarDTO>> UpdateMe(
        [FromBody] UsuarioAlterarDTO dto)
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized();

            var userId = int.Parse(userIdClaim.Value);

            var usuario = await _usuarioService.UpdateAsync(userId, dto);
            usuario.EmailConfirmado = true; // Sem confirmação, a requisição não chega aqui.
            return Ok(usuario);
        }

        [HttpPut("me/tema")]
        [SwaggerOperation(
         Summary = "Grava o tema da conta",
         Description = "Guarda o modo claro ou escuro, para valer em todos os aparelhos da pessoa.",
         OperationId = "SalvarTema")]
        public async Task<IActionResult> SalvarTema([FromBody] TemaSalvarDTO dto)
        {
            var usuarioId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

            await _usuarioService.SalvarTemaAsync(usuarioId, dto.Tema);
            return NoContent();
        }

        [HttpPut("me/moeda")]
        [SwaggerOperation(
         Summary = "Grava a moeda da conta",
         Description = "Guarda a moeda em que os valores aparecem (BRL, USD, EUR ou GBP). Muda só o símbolo: nenhum valor é convertido.",
         OperationId = "SalvarMoeda")]
        public async Task<IActionResult> SalvarMoeda([FromBody] MoedaSalvarDTO dto)
        {
            var usuarioId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

            await _usuarioService.SalvarMoedaAsync(usuarioId, dto.Moeda);
            return NoContent();
        }

        [HttpPut("me/proxima-fatura")]
        [SwaggerOperation(
         Summary = "Liga ou desliga a próxima fatura",
         Description = "Guarda na conta se o site abre no mês seguinte depois que as faturas do mês vencem.",
         OperationId = "SalvarProximaFatura")]
        public async Task<IActionResult> SalvarProximaFatura([FromBody] ProximaFaturaSalvarDTO dto)
        {
            var usuarioId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

            await _usuarioService.SalvarProximaFaturaAsync(usuarioId, dto.Mostrar!.Value);
            return NoContent();
        }

        [HttpPut("me/lembrete-vencimento")]
        [SwaggerOperation(
         Summary = "Liga ou desliga o lembrete de vencimento",
         Description = "Guarda na conta se ela recebe um e-mail 3 dias antes de pagar cada fatura do cartão.",
         OperationId = "SalvarLembreteVencimento")]
        public async Task<IActionResult> SalvarLembreteVencimento([FromBody] LembreteVencimentoSalvarDTO dto)
        {
            var usuarioId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

            await _usuarioService.SalvarLembreteVencimentoAsync(usuarioId, dto.Ligado!.Value);
            return NoContent();
        }

        [HttpPost("me/email")]
        [EnableRateLimiting(LimitesAcesso.PoliticaTroca)]
        [SwaggerOperation(
         Summary = "Pede a troca do e-mail da conta",
         Description = "Confere a senha atual e envia um link ao e-mail novo. O e-mail da conta só muda quando o link é confirmado.",
         OperationId = "TrocarEmail")]
        public async Task<IActionResult> TrocarEmail([FromBody] TrocarEmailRequestDTO dto)
        {
            var usuarioId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

            // Sem o cancelamento da requisição, como no link de confirmação do cadastro.
            return RespostaEnvioLink.De(await _confirmacaoEmailService.SolicitarTrocaAsync(usuarioId, dto.NovoEmail, dto.Senha));
        }

        [HttpPut("me/senha")]
        [EnableRateLimiting(LimitesAcesso.PoliticaTroca)]
        [SwaggerOperation(
         Summary = "Troca a senha da conta",
         Description = "Confere a senha atual, grava a nova e encerra todas as sessões, inclusive a que fez o pedido.",
         OperationId = "TrocarSenha")]
        public async Task<IActionResult> TrocarSenha([FromBody] TrocarSenhaRequestDTO dto)
        {
            var usuarioId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

            await _usuarioService.TrocarSenhaAsync(usuarioId, dto.SenhaAtual, dto.NovaSenha);
            return NoContent();
        }

        [HttpDelete("me")]
        [EnableRateLimiting(LimitesAcesso.PoliticaTroca)]
        [SwaggerOperation(
         Summary = "Exclui a conta do usuário autenticado",
         Description = "Confere a senha e remove permanentemente o usuário logado e todos os dados associados.",
         OperationId = "ExcluirUsuarioLogado")]
        public async Task<IActionResult> DeleteMe([FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ExcluirContaRequestDTO? dto)
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized();

            var userId = int.Parse(userIdClaim.Value);

            await _usuarioService.DeleteAsync(userId, dto?.Senha ?? string.Empty);
            return NoContent();
        }
    }
}
