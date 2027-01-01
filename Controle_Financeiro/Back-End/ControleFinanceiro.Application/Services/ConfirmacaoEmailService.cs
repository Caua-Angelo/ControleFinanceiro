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

        private static readonly TimeSpan EsperaDoAviso = TimeSpan.FromSeconds(10);

        private readonly IUsuarioRepository _usuarioRepository;
        private readonly ITokenConfirmacaoEmailRepository _tokenRepository;
        private readonly ITokenRecuperacaoSenhaRepository _tokenSenhaRepository;
        private readonly IEmailSender _emailSender;
        private readonly ConfirmacaoEmailOpcoes _opcoes;
        private readonly RecuperacaoSenhaOpcoes _site;
        private readonly TimeProvider _relogio;
        private readonly ILogger<ConfirmacaoEmailService> _logger;

        public ConfirmacaoEmailService(
            IUsuarioRepository usuarioRepository,
            ITokenConfirmacaoEmailRepository tokenRepository,
            ITokenRecuperacaoSenhaRepository tokenSenhaRepository,
            IEmailSender emailSender,
            ConfirmacaoEmailOpcoes opcoes,
            RecuperacaoSenhaOpcoes site,
            TimeProvider relogio,
            ILogger<ConfirmacaoEmailService> logger)
        {
            _usuarioRepository = usuarioRepository;
            _tokenRepository = tokenRepository;
            _tokenSenhaRepository = tokenSenhaRepository;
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
                ?? throw new NaoEncontradoException("Não encontramos a sua conta. Saia e entre de novo.");
            if (usuario.EmailConfirmadoEm is not null)
                return ResultadoEnvioConfirmacao.JaConfirmado;

            return await EnviarLinkAsync(usuario, novoEmail: null, cancellationToken);
        }

        public async Task<ResultadoEnvioConfirmacao> SolicitarTrocaAsync(
            int usuarioId, string novoEmail, string senha, CancellationToken cancellationToken = default)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(usuarioId)
                ?? throw new NaoEncontradoException("Não encontramos a sua conta. Saia e entre de novo.");

            DomainExceptionValidation.When(
                !Senhas.Confere(senha, usuario),
                Senhas.MensagemDeRecusa(usuario));

            var email = Usuario.NormalizarEmail(novoEmail);
            DomainExceptionValidation.When(
                email.Length > ConfirmacaoEmailOpcoes.TamanhoMaximoEmail || !RecuperacaoSenhaService.EmailValido(email),
                ConfirmacaoEmailOpcoes.MensagemEmailInvalido);
            DomainExceptionValidation.When(email == Usuario.NormalizarEmail(usuario.Email), ConfirmacaoEmailOpcoes.MensagemMesmoEmail);
            await RecusarEmailEmUsoAsync(email);

            return await EnviarLinkAsync(usuario, email, cancellationToken);
        }

        private async Task RecusarEmailEmUsoAsync(string email)
        {
            if (await _usuarioRepository.GetByEmailAsync(email) is not null)
                throw new OperacaoInvalidaException(ConfirmacaoEmailOpcoes.MensagemEmailJaCadastrado);
        }

        /// <summary>Com <paramref name="novoEmail"/>, o link vai para ele e conclui a troca.</summary>
        private async Task<ResultadoEnvioConfirmacao> EnviarLinkAsync(Usuario usuario, string? novoEmail, CancellationToken cancellationToken)
        {
            var usuarioId = usuario.Id;
            var token = TokenDeEmail.Gerar();
            TokenConfirmacaoEmail registro;

            await Reserva.WaitAsync(cancellationToken);
            try
            {
                var agora = Agora;
                if (await _tokenRepository.ContarDaContaDesdeAsync(usuarioId, agora.AddDays(-1)) >= _opcoes.MaxPorContaPorDia)
                    return ResultadoEnvioConfirmacao.MuitosPedidosNoDia;

                if (await _tokenRepository.ContarDaContaDesdeAsync(usuarioId, agora.AddHours(-1)) >= _opcoes.MaxPorContaPorHora)
                    return ResultadoEnvioConfirmacao.MuitosPedidos;

                if (await _tokenRepository.ContarDesdeAsync(agora.AddDays(-1)) >= _opcoes.LimiteDiario)
                {
                    _logger.LogWarning("Teto diário de e-mails de confirmação atingido ({Limite}).", _opcoes.LimiteDiario);
                    return ResultadoEnvioConfirmacao.Indisponivel;
                }

                registro = new TokenConfirmacaoEmail(
                    usuarioId, TokenDeEmail.CalcularHash(token), agora, agora.AddHours(_opcoes.ValidadeHoras), novoEmail);
                await _tokenRepository.AddAsync(registro);
                await _tokenRepository.SaveAsync();
            }
            finally
            {
                Reserva.Release();
            }

            var pagina = $"{_site.FrontendBaseUrl.TrimEnd('/')}/confirmar-email";
            try
            {
                if (novoEmail is null)
                    await _emailSender.EnviarLinkConfirmacaoEmailAsync(usuario.Email, usuario.Nome, $"{pagina}#token={token}", cancellationToken);
                else
                    await _emailSender.EnviarLinkTrocaEmailAsync(novoEmail, usuario.Nome, $"{pagina}?troca=1#token={token}", cancellationToken);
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

            if (registro.NovoEmail is not null)
            {
                await ConcluirTrocaAsync(registro, registro.NovoEmail, agora);
                return;
            }

            registro.Usuario.ConfirmarEmail(agora);
            registro.MarcarComoUsado(agora);
            await _tokenRepository.SaveAsync();
        }

        private async Task ConcluirTrocaAsync(TokenConfirmacaoEmail registro, string novoEmail, DateTime agora)
        {
            await RecusarEmailEmUsoAsync(novoEmail);

            var usuario = registro.Usuario;
            var emailAntigo = usuario.Email;
            usuario.TrocarEmail(novoEmail, agora);
            registro.MarcarComoUsado(agora);
            // Os links de senha em aberto foram para o e-mail antigo.
            await _tokenSenhaRepository.InvalidarAbertosAsync(usuario.Id, agora);
            // Salva tudo junto; se outra conta pegou o e-mail neste instante, o índice único recusa.
            await _usuarioRepository.SaveAsync();

            try
            {
                using var espera = new CancellationTokenSource(EsperaDoAviso);
                await _emailSender.EnviarAvisoTrocaEmailAsync(emailAntigo, usuario.Nome, espera.Token);
            }
            catch (Exception ex)
            {
                _logger.LogError("Falha ao avisar a troca de e-mail do usuário {UsuarioId}: {Erro}", usuario.Id, ex.GetType().Name);
            }
        }
    }
}
