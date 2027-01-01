using System.Text.RegularExpressions;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using Microsoft.Extensions.Logging;

namespace ControleFinanceiro.Application.Services
{
    public class RecuperacaoSenhaService : IRecuperacaoSenhaService
    {
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly ITokenRecuperacaoSenhaRepository _tokenRepository;
        private readonly ITokenConfirmacaoEmailRepository _tokenEmailRepository;
        private readonly IEmailSender _emailSender;
        private readonly RecuperacaoSenhaOpcoes _opcoes;
        private readonly TimeProvider _relogio;
        private readonly ILogger<RecuperacaoSenhaService> _logger;

        public RecuperacaoSenhaService(
            IUsuarioRepository usuarioRepository,
            ITokenRecuperacaoSenhaRepository tokenRepository,
            ITokenConfirmacaoEmailRepository tokenEmailRepository,
            IEmailSender emailSender,
            RecuperacaoSenhaOpcoes opcoes,
            TimeProvider relogio,
            ILogger<RecuperacaoSenhaService> logger)
        {
            _usuarioRepository = usuarioRepository;
            _tokenRepository = tokenRepository;
            _tokenEmailRepository = tokenEmailRepository;
            _emailSender = emailSender;
            _opcoes = opcoes;
            _relogio = relogio;
            _logger = logger;
        }

        public static string NormalizarEmail(string? email) => Usuario.NormalizarEmail(email);

        public static bool EmailValido(string email) => Regex.IsMatch(email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$");

        public async Task SolicitarAsync(string email, CancellationToken cancellationToken = default)
        {
            var emailNormalizado = NormalizarEmail(email);
            if (!EmailValido(emailNormalizado))
                return;

            var usuario = await _usuarioRepository.GetByEmailAsync(emailNormalizado);
            if (usuario is null)
            {
                _logger.LogInformation("Recuperação de senha pedida para um e-mail sem conta.");
                return;
            }

            await EnviarLinkAsync(usuario, cancellationToken);
        }

        public async Task<ResultadoEnvioSenha> EnviarParaContaAsync(int usuarioId, CancellationToken cancellationToken = default)
        {
            var usuario = await _usuarioRepository.GetByIdAsync(usuarioId)
                ?? throw new NaoEncontradoException("Esta conta não existe mais.");

            return await EnviarLinkAsync(usuario, cancellationToken);
        }

        private async Task<ResultadoEnvioSenha> EnviarLinkAsync(Usuario usuario, CancellationToken cancellationToken)
        {
            var agora = _relogio.GetUtcNow().UtcDateTime;
            var pedidosNaHora = await _tokenRepository.ContarDesdeAsync(usuario.Id, agora.AddHours(-1));
            if (pedidosNaHora >= _opcoes.MaxPedidosPorEmailPorHora)
            {
                _logger.LogWarning("Recuperação de senha acima do limite por e-mail para o usuário {UsuarioId}.", usuario.Id);
                return ResultadoEnvioSenha.MuitosPedidos;
            }

            await _tokenRepository.InvalidarAbertosAsync(usuario.Id, agora);

            var token = TokenDeEmail.Gerar();
            await _tokenRepository.AddAsync(new TokenRecuperacaoSenha(
                usuario.Id, TokenDeEmail.CalcularHash(token), agora, agora.AddMinutes(_opcoes.ValidadeMinutos)));
            await _tokenRepository.SaveAsync();

            var link = $"{_opcoes.FrontendBaseUrl.TrimEnd('/')}/redefinir-senha#token={token}";
            try
            {
                await _emailSender.EnviarLinkRecuperacaoSenhaAsync(usuario.Email, usuario.Nome, link, cancellationToken);
                _logger.LogInformation("E-mail de recuperação de senha enviado para o usuário {UsuarioId}.", usuario.Id);
                return ResultadoEnvioSenha.Enviado;
            }
            catch (Exception ex)
            {
                _logger.LogError("Falha ao enviar o e-mail de recuperação de senha do usuário {UsuarioId}: {Erro}", usuario.Id, ex.GetType().Name);
                return ResultadoEnvioSenha.Falhou;
            }
        }

        public async Task RedefinirAsync(string token, string novaSenha)
        {
            DomainExceptionValidation.When(string.IsNullOrEmpty(novaSenha) || novaSenha.Length < 8,
                RecuperacaoSenhaOpcoes.MensagemSenhaCurta);

            DomainExceptionValidation.When(string.IsNullOrWhiteSpace(token),
                RecuperacaoSenhaOpcoes.MensagemLinkInvalido);

            var agora = _relogio.GetUtcNow().UtcDateTime;
            var registro = await _tokenRepository.GetByHashAsync(TokenDeEmail.CalcularHash(token.Trim()));
            if (registro is null || !registro.EstaValido(agora))
            {
                _logger.LogWarning("Troca de senha recusada: link inválido ou expirado.");
                throw new DomainExceptionValidation(RecuperacaoSenhaOpcoes.MensagemLinkInvalido);
            }

            // O link prova o acesso à caixa de entrada, então também confirma o e-mail.
            registro.Usuario.RedefinirSenhaPeloLink(BCrypt.Net.BCrypt.HashPassword(novaSenha), agora);
            registro.MarcarComoUsado(agora);
            await _tokenEmailRepository.InvalidarTrocasAbertasAsync(registro.UsuarioId, agora);
            await _tokenRepository.SaveAsync();

            _logger.LogInformation("Senha redefinida pela recuperação para o usuário {UsuarioId}.", registro.UsuarioId);
        }
    }
}
