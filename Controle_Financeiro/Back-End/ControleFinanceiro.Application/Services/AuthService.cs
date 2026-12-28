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
        private readonly IJwtService _jwtService;
        private readonly FilaEmail _filaEmail;
        private readonly ConfirmacaoEmailOpcoes _confirmacaoEmail;
        private readonly TimeProvider _relogio;

        public AuthService(
            IUsuarioRepository usuarioRepository,
            IJwtService jwtService,
            FilaEmail filaEmail,
            ConfirmacaoEmailOpcoes confirmacaoEmail,
            TimeProvider relogio)
        {
            _filaEmail = filaEmail;
            _confirmacaoEmail = confirmacaoEmail;
            _relogio = relogio;
            _usuarioRepository = usuarioRepository;
            _jwtService = jwtService;
        }
        public async Task<LoginResponseDto> LoginAsync(LoginRequestDto dto)
        {
            var usuario = await _usuarioRepository.GetByEmailAsync(dto.Email);

            if (usuario is null || !BCrypt.Net.BCrypt.Verify(dto.Senha, usuario.HashSenha))
                throw new NaoAutorizadoException("E-mail ou senha incorretos.");

            var token = _jwtService.GenerateToken(usuario, dto.ManterConectado);
            return new LoginResponseDto(token, usuario.EmailConfirmadoEm is not null || !_confirmacaoEmail.Obrigatoria);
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

            // Sem a confirmação ligada, a conta fica sem data e por isso nunca é apagada por não ter confirmado.
            if (_confirmacaoEmail.Obrigatoria)
                usuario.RegistrarCriacao(_relogio.GetUtcNow().UtcDateTime);

            await _usuarioRepository.AddAsync(usuario);
            await _usuarioRepository.SaveAsync();

            if (_confirmacaoEmail.Obrigatoria)
                _filaEmail.Enfileirar(TipoEmail.Cadastro, usuario.Email);
        }
    }
}
