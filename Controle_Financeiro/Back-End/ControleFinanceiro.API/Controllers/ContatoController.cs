using System.Text.RegularExpressions;
using ControleFinanceiro.Application.DTO.Contato;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.API.Seguranca;
using ControleFinanceiro.Domain.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Swashbuckle.AspNetCore.Annotations;

namespace ControleFinanceiro.API.Controllers
{
    /// <summary>Mensagens da página de contato, que abre sem login.</summary>
    [ApiController]
    [Route("api/contato")]
    public class ContatoController : ControllerBase
    {
        private static readonly Dictionary<string, string> Assuntos = new()
        {
            ["duvida"] = "Dúvida",
            ["problema"] = "Problema",
            ["sugestao"] = "Sugestão",
            ["conta"] = "Minha conta",
        };

        private readonly IEmailSender _email;
        private readonly ContatoOpcoes _opcoes;
        private readonly LimiteDeContato _limite;
        private readonly ILogger<ContatoController> _logger;

        public ContatoController(IEmailSender email, ContatoOpcoes opcoes, LimiteDeContato limite, ILogger<ContatoController> logger)
        {
            _email = email;
            _opcoes = opcoes;
            _limite = limite;
            _logger = logger;
        }

        [HttpPost]
        [EnableRateLimiting(LimitesAcesso.PoliticaContato)]
        [SwaggerOperation(
         Summary = "Envia uma mensagem a quem cuida do site",
         Description = "Não precisa de login. A mensagem vai por e-mail e não é guardada no banco.",
         OperationId = "EnviarContato")]
        public async Task<IActionResult> Enviar([FromBody] ContatoRequestDTO dto)
        {
            // Quebra de linha no nome mudaria o assunto do e-mail.
            var nome = Regex.Replace(dto.Nome ?? string.Empty, @"[\s\p{Cc}]+", " ").Trim();
            var email = dto.Email?.Trim() ?? string.Empty;
            var mensagem = dto.Mensagem?.Trim() ?? string.Empty;
            Assuntos.TryGetValue(dto.Assunto ?? string.Empty, out var assunto);

            var erro = Conferir(nome, email, assunto, mensagem);
            if (erro is not null)
                return BadRequest(new { mensagem = erro });

            if (!_limite.Contar())
                return StatusCode(StatusCodes.Status429TooManyRequests, new { mensagem = _opcoes.MensagemLimiteDiario });

            try
            {
                // Sem o cancelamento da requisição: fechar a página não pode perder a mensagem.
                await _email.EnviarContatoAsync(_opcoes.Email, new MensagemDeContato(nome, email, assunto!, mensagem));
                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError("Falha ao enviar uma mensagem de contato: {Erro}", ex.GetType().Name);
                return StatusCode(StatusCodes.Status502BadGateway, new { mensagem = _opcoes.MensagemFalha });
            }
        }

        private static string? Conferir(string nome, string email, string? assunto, string mensagem)
        {
            if (nome.Length is 0 or > ContatoOpcoes.TamanhoDoNome)
                return $"Escreva o seu nome, com até {ContatoOpcoes.TamanhoDoNome} letras.";
            if (email.Length > ContatoOpcoes.TamanhoDoEmail
                || !RecuperacaoSenhaService.EmailValido(email)
                || !System.Net.Mail.MailAddress.TryCreate(email, out var endereco)
                || endereco.Address != email)
                return "O e-mail informado não é válido.";
            if (assunto is null)
                return "Escolha o assunto.";
            if (mensagem.Length is 0 or > ContatoOpcoes.TamanhoDaMensagem)
                return "Escreva a mensagem, com até 1.000 letras.";
            return null;
        }
    }
}
