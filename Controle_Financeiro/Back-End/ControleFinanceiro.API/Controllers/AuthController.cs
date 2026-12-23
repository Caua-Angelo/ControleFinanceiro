using ControleFinanceiro.Application.DTO.Auth;
using ControleFinanceiro.Application.DTO.RecuperacaoSenha;
using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.API.Seguranca;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace ControleFinanceiro.API.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly IRecuperacaoSenhaService _recuperacaoSenhaService;
        private readonly FilaRecuperacaoSenha _filaRecuperacaoSenha;

        public AuthController(
            IAuthService authService,
            IRecuperacaoSenhaService recuperacaoSenhaService,
            FilaRecuperacaoSenha filaRecuperacaoSenha)
        {
            _authService = authService;
            _recuperacaoSenhaService = recuperacaoSenhaService;
            _filaRecuperacaoSenha = filaRecuperacaoSenha;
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
            _filaRecuperacaoSenha.Enfileirar(email);
            return Ok(new { mensagem = RecuperacaoSenhaOpcoes.MensagemNeutra });
        }

        [HttpPost("redefinir-senha")]
        [EnableRateLimiting(LimitesAcesso.PoliticaTroca)]
        public async Task<IActionResult> RedefinirSenha([FromBody] RedefinirSenhaRequestDTO dto)
        {
            await _recuperacaoSenhaService.RedefinirAsync(dto.Token, dto.NovaSenha);
            return NoContent();
        }
    }
}

