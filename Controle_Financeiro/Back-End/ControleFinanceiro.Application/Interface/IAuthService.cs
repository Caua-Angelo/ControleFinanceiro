using ControleFinanceiro.Application.DTO.Auth;
using ControleFinanceiro.Application.DTO.Usuario;

namespace ControleFinanceiro.Application.Interfaces
{
    public interface IAuthService
    {
        Task<LoginResponseDto> LoginAsync(LoginRequestDto dto);
        /// <summary>Entra na conta ligada ao Google. Na primeira vez, liga à conta do mesmo e-mail ou cria uma.</summary>
        Task<LoginResponseDto> LoginGoogleAsync(LoginGoogleRequestDto dto, CancellationToken cancellationToken = default);
        Task RegisterAsync(UsuarioIncluirDTO dto);
    }
}
