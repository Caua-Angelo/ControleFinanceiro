using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using Microsoft.Extensions.Logging;

namespace ControleFinanceiro.Application.Services
{
    public class ConfirmacaoEmailService : IConfirmacaoEmailService
    {
        // Contar e gravar precisam ser um passo só; sem isso, pedidos simultâneos passariam juntos pelo limite.
        private static readonly SemaphoreSlim Reserva = new(1, 1);

        private readonly IUsuarioRepository _usuarioRepository;
        private readonly ITokenConfirmacaoEmailRepository _tokenRepository;
        private readonly IEmailSender _emailSender;
        private readonly ConfirmacaoEmailOpcoes _opcoes;
        private readonly RecuperacaoSenhaOpcoes _site;
        private readonly TimeProvider _relogio;
        private readonly ILogger<ConfirmacaoEmailService> _logger;

        public ConfirmacaoEmailService(
            IUsuarioRepository usuarioRepository,
            ITokenConfirmacaoEmailRepository tokenRepository,
            IEmailSender emailSender,
            ConfirmacaoEmailOpcoes opcoes,
            RecuperacaoSenhaOpcoes site,
            TimeProvider relogio,
            ILogger<ConfirmacaoEmailService> logger)
        {
            _usuarioRepository = usuarioRepository;
            _tokenRepository = tokenRepository;
            _emailSender = emailSender;
            _opcoes = opcoes;
            _site = site;
            _relogio = relogio;
            _logger = logger;
        }

        private DateTime Agora => _relogio.GetUtcNow().UtcDateTime;

        public async Task ProcessarCadastroAsync(string email, CancellationToken cancellationToken = default)
        {
            var usuario = await _usuarioRepository.GetByEmailAsync(email);
            if (usuario is not null)
                await EnviarAsync(usuario.Id, cancellationToken);

            var apagadas = await _tokenRepository.ApagarContasAbandonadasAsync(Agora.AddDays(-_opcoes.DiasParaApagarConta));
            if (apagadas > 0)
                _logger.LogWarning("{Quantidade} conta(s) sem e-mail confirmado apagada(s).", apagadas);
        }

        public async Task<ResultadoEnvioConfirmacao> EnviarAsync(int usuarioId, CancellationToken cancellationToken = default)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(usuarioId)
                ?? throw new NaoEncontradoException("Usuário não encontrado.");
            if (usuario.EmailConfirmadoEm is not null)
                return ResultadoEnvioConfirmacao.JaConfirmado;

            var token = TokenDeEmail.Gerar();
            TokenConfirmacaoEmail registro;

            await Reserva.WaitAsync(cancellationToken);
            try
            {
                var agora = Agora;
                if (await _tokenRepository.ContarDaContaDesdeAsync(usuarioId, agora.AddHours(-1)) >= _opcoes.MaxPorContaPorHora)
                    return ResultadoEnvioConfirmacao.MuitosPedidos;

                if (await _tokenRepository.ContarDesdeAsync(agora.AddDays(-1)) >= _opcoes.LimiteDiario)
                {
                    _logger.LogWarning("Teto diário de e-mails de confirmação atingido ({Limite}).", _opcoes.LimiteDiario);
                    return ResultadoEnvioConfirmacao.Indisponivel;
                }

                registro = new TokenConfirmacaoEmail(
                    usuarioId, TokenDeEmail.CalcularHash(token), agora, agora.AddHours(_opcoes.ValidadeHoras));
                await _tokenRepository.AddAsync(registro);
                await _tokenRepository.SaveAsync();
            }
            finally
            {
                Reserva.Release();
            }

            var link = $"{_site.FrontendBaseUrl.TrimEnd('/')}/confirmar-email#token={token}";
            try
            {
                await _emailSender.EnviarLinkConfirmacaoEmailAsync(usuario.Email, usuario.Nome, link, cancellationToken);
            }
            catch (Exception ex)
            {
                _logger.LogError("Falha ao enviar o e-mail de confirmação do usuário {UsuarioId}: {Erro}", usuarioId, ex.GetType().Name);

                // O link não saiu: não conta no limite, e o anterior continua valendo.
                _tokenRepository.Remove(registro);
                await _tokenRepository.SaveAsync();
                return ResultadoEnvioConfirmacao.Indisponivel;
            }

            await _tokenRepository.InvalidarAnterioresAsync(registro, Agora);
            await _tokenRepository.SaveAsync();
            return ResultadoEnvioConfirmacao.Enviado;
        }

        public async Task ConfirmarAsync(string token)
        {
            var agora = Agora;
            var registro = string.IsNullOrWhiteSpace(token)
                ? null
                : await _tokenRepository.GetByHashAsync(TokenDeEmail.CalcularHash(token.Trim()));

            if (registro is null || !registro.EstaValido(agora))
                throw new DomainExceptionValidation(ConfirmacaoEmailOpcoes.MensagemLinkInvalido);

            registro.Usuario.ConfirmarEmail(agora);
            registro.MarcarComoUsado(agora);
            await _tokenRepository.SaveAsync();
        }
    }
}
