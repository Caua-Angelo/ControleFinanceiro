using ControleFinanceiro.Application.DTO.Auth;
using ControleFinanceiro.Application.DTO.ConfirmacaoEmail;
using ControleFinanceiro.Application.DTO.RecuperacaoSenha;
using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.API.Seguranca;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using System.Security.Claims;

namespace ControleFinanceiro.API.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly IRecuperacaoSenhaService _recuperacaoSenhaService;
        private readonly IConfirmacaoEmailService _confirmacaoEmailService;
        private readonly FilaEmail _filaEmail;

        public AuthController(
            IAuthService authService,
            IRecuperacaoSenhaService recuperacaoSenhaService,
            IConfirmacaoEmailService confirmacaoEmailService,
            FilaEmail filaEmail)
        {
            _authService = authService;
            _recuperacaoSenhaService = recuperacaoSenhaService;
            _confirmacaoEmailService = confirmacaoEmailService;
            _filaEmail = filaEmail;
        }

        [HttpPost("login")]
        [EnableRateLimiting(LimitesAcesso.PoliticaLogin)]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto dto)
        {
                var result = await _authService.LoginAsync(dto);
                return Ok(result);
        }

        [HttpPost("register")]
        [EnableRateLimiting(LimitesAcesso.PoliticaCadastro)]
        public async Task<IActionResult> Register([FromBody] UsuarioIncluirDTO dto)
        {
                await _authService.RegisterAsync(dto);
                return Created("", null);
        }
    
        [HttpPost("esqueci-senha")]
        [EnableRateLimiting(LimitesAcesso.PoliticaPedido)]
        public IActionResult EsqueciSenha([FromBody] EsqueciSenhaRequestDTO dto)
        {
            var email = RecuperacaoSenhaService.NormalizarEmail(dto.Email);
            if (!RecuperacaoSenhaService.EmailValido(email))
                return BadRequest(new { mensagem = "O e-mail informado não é válido." });

            // A busca da conta e o envio acontecem em segundo plano: a resposta é sempre a mesma.
            _filaEmail.Enfileirar(TipoEmail.RecuperacaoSenha, email);
            return Ok(new { mensagem = RecuperacaoSenhaOpcoes.MensagemNeutra });
        }

        [HttpPost("redefinir-senha")]
        [EnableRateLimiting(LimitesAcesso.PoliticaTroca)]
        public async Task<IActionResult> RedefinirSenha([FromBody] RedefinirSenhaRequestDTO dto)
        {
            await _recuperacaoSenhaService.RedefinirAsync(dto.Token, dto.NovaSenha);
            return NoContent();
        }

        [HttpPost("confirmar-email")]
        [EnableRateLimiting(LimitesAcesso.PoliticaConfirmacao)]
        public async Task<IActionResult> ConfirmarEmail([FromBody] ConfirmarEmailRequestDTO dto)
        {
            await _confirmacaoEmailService.ConfirmarAsync(dto.Token);
            return NoContent();
        }

        [Authorize]
        [PermiteEmailNaoConfirmado]
        [HttpPost("enviar-confirmacao")]
        public async Task<IActionResult> EnviarConfirmacao()
        {
            var usuarioId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            // Sem o cancelamento da requisição: desistir no meio do envio não pode descontar o e-mail do limite.
            return await _confirmacaoEmailService.EnviarAsync(usuarioId) switch
            {
                ResultadoEnvioConfirmacao.MuitosPedidos => StatusCode(
                    StatusCodes.Status429TooManyRequests, new { mensagem = ConfirmacaoEmailOpcoes.MensagemMuitosPedidos }),
                ResultadoEnvioConfirmacao.Indisponivel => StatusCode(
                    StatusCodes.Status429TooManyRequests, new { mensagem = ConfirmacaoEmailOpcoes.MensagemEnvioIndisponivel }),
                _ => NoContent(),
            };
        }
    }
}

