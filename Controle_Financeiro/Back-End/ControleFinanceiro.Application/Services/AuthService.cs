using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Application.DTO.Auth;
using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;


namespace ControleFinanceiro.Application.Services
{
    public class AuthService : IAuthService
    {

        private readonly IUsuarioRepository _usuarioRepository;
        private readonly ITokenConfirmacaoEmailRepository _tokenEmailRepository;
        private readonly IJwtService _jwtService;
        private readonly FilaEmail _filaEmail;
        private readonly ConfirmacaoEmailOpcoes _confirmacaoEmail;
        private readonly TimeProvider _relogio;
        private readonly IGoogleCliente _google;
        private readonly LoginGoogleOpcoes _loginGoogle;

        public AuthService(
            IUsuarioRepository usuarioRepository,
            ITokenConfirmacaoEmailRepository tokenEmailRepository,
            IJwtService jwtService,
            FilaEmail filaEmail,
            ConfirmacaoEmailOpcoes confirmacaoEmail,
            TimeProvider relogio,
            IGoogleCliente google,
            LoginGoogleOpcoes loginGoogle)
        {
            _google = google;
            _loginGoogle = loginGoogle;
            _filaEmail = filaEmail;
            _confirmacaoEmail = confirmacaoEmail;
            _relogio = relogio;
            _usuarioRepository = usuarioRepository;
            _tokenEmailRepository = tokenEmailRepository;
            _jwtService = jwtService;
        }
        public async Task<LoginResponseDto> LoginAsync(LoginRequestDto dto)
        {
            var usuario = await _usuarioRepository.GetByEmailAsync(dto.Email);

            if (usuario is null || !Senhas.Confere(dto.Senha, usuario))
                throw new NaoAutorizadoException("E-mail ou senha incorretos.");

            return Entrar(usuario, dto.ManterConectado);
        }

        private LoginResponseDto Entrar(Usuario usuario, bool manterConectado)
        {
            RecusarBloqueada(usuario);
            return new(_jwtService.GenerateToken(usuario, manterConectado),
                usuario.EmailConfirmadoEm is not null || !_confirmacaoEmail.Obrigatoria);
        }

        /// <summary>Só depois da senha certa ou do Google, para não contar a outros quem tem conta.</summary>
        private static void RecusarBloqueada(Usuario usuario)
        {
            if (usuario.BloqueadoEm is not null)
                throw new ForbiddenException("Esta conta está bloqueada. Fale com a gente pela página de contato.");
        }

        public async Task<LoginResponseDto> LoginGoogleAsync(LoginGoogleRequestDto dto, CancellationToken cancellationToken = default)
        {
            if (!_google.Configurado)
                throw new NaoEncontradoException(LoginGoogleOpcoes.MensagemDesligado);

            if (string.IsNullOrWhiteSpace(dto.Codigo) || string.IsNullOrWhiteSpace(dto.Verificador)
                || string.IsNullOrWhiteSpace(dto.Nonce) || dto.Site is null || !_loginGoogle.Sites.Contains(dto.Site))
                throw new DadoInvalidoException(LoginGoogleOpcoes.MensagemFalha);

            var conta = await _google.IdentificarAsync(
                new PedidoGoogle(dto.Codigo, dto.Verificador, dto.Nonce, dto.Site + LoginGoogleOpcoes.TelaDeVolta), cancellationToken)
                ?? throw new DadoInvalidoException(LoginGoogleOpcoes.MensagemFalha);

            var usuario = await _usuarioRepository.GetByGoogleIdAsync(conta.Id)
                ?? await LigarOuCriarAsync(conta);
            return Entrar(usuario, dto.ManterConectado);
        }

        private async Task<Usuario> LigarOuCriarAsync(ContaGoogle conta)
        {
            var agora = _relogio.GetUtcNow().UtcDateTime;
            var existente = await _usuarioRepository.GetByEmailAsync(conta.Email);
            if (existente is not null)
            {
                // Num e-mail de outro provedor, o dono pode ter mudado depois que o Google o conferiu.
                if (!conta.EmailGarantido)
                    throw new OperacaoInvalidaException(LoginGoogleOpcoes.MensagemUseASenha);

                RecusarBloqueada(existente);
                var daConta = (await _usuarioRepository.GetByIdTrackedAsync(existente.Id))!;
                daConta.LigarAoGoogle(conta.Id, agora);
                await _tokenEmailRepository.InvalidarTrocasAbertasAsync(daConta.Id, agora);
                await _usuarioRepository.SaveAsync();
                return daConta;
            }

            var novo = Usuario.PeloGoogle(conta.Nome, conta.Email, conta.Id);
            if (conta.EmailGarantido)
                novo.ConfirmarEmail(agora);
            await CriarAsync(novo, agora);
            return novo;
        }

        private async Task CriarAsync(Usuario usuario, DateTime agora)
        {
            // Sem a confirmação ligada, a conta fica sem data e por isso nunca é apagada por não ter confirmado.
            if (_confirmacaoEmail.Obrigatoria)
                usuario.RegistrarCriacao(agora);

            await _usuarioRepository.AddAsync(usuario);
            await _usuarioRepository.SaveAsync();

            if (_confirmacaoEmail.Obrigatoria && usuario.EmailConfirmadoEm is null)
                _filaEmail.Enfileirar(TipoEmail.Cadastro, usuario.Email);
        }

        public async Task RegisterAsync(UsuarioIncluirDTO dto)
        {
            var existente = await _usuarioRepository.GetByEmailAsync(dto.Email);
            if (existente is not null)
                throw new OperacaoInvalidaException("Já existe uma conta com este e-mail. Entre nela ou use outro.");

            if(dto.Senha.Length < 8)
            {
                throw new OperacaoInvalidaException("A senha precisa ter no mínimo 8 caracteres.");
            }
            var senhaHash = BCrypt.Net.BCrypt.HashPassword(dto.Senha);
            var usuario = new Usuario(dto.Nome, dto.DataNascimento, dto.Email, senhaHash);

            await CriarAsync(usuario, _relogio.GetUtcNow().UtcDateTime);
        }
    }
}
