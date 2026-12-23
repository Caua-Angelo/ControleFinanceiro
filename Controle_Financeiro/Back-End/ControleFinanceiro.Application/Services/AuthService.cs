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

        public AuthService(IUsuarioRepository usuarioRepository, IJwtService jwtService)
        {
            _usuarioRepository = usuarioRepository;
            _jwtService = jwtService;
        }
        public async Task<LoginResponseDto> LoginAsync(LoginRequestDto dto)
        {
            var usuario = await _usuarioRepository.GetByEmailAsync(dto.Email);

            if (usuario is null || !BCrypt.Net.BCrypt.Verify(dto.Senha, usuario.HashSenha))
                throw new NaoAutorizadoException("Credenciais inválidas.");

            var token = _jwtService.GenerateToken(usuario);
            return new LoginResponseDto(token);
        }

        public async Task RegisterAsync(UsuarioIncluirDTO dto)
        {
            var existente = await _usuarioRepository.GetByEmailAsync(dto.Email);
            if (existente is not null)
                throw new OperacaoInvalidaException("E-mail já cadastrado.");

            if(dto.Senha.Length < 8)
            {
                throw new OperacaoInvalidaException("A senha precisar ter no mínimo 8 caracteres.");
            }
            var senhaHash = BCrypt.Net.BCrypt.HashPassword(dto.Senha);
            var usuario = new Usuario(dto.Nome, dto.DataNascimento, dto.Email, senhaHash);

            await _usuarioRepository.AddAsync(usuario);
            await _usuarioRepository.SaveAsync();
        }
    }
}
