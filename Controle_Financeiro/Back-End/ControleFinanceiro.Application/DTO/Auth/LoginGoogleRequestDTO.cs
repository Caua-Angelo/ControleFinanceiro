namespace ControleFinanceiro.Application.DTO.Auth
{
    /// <param name="Site">Endereço do site em que a pessoa está, sem caminho.</param>
    public record LoginGoogleRequestDto(string? Codigo, string? Verificador, string? Nonce, string? Site, bool ManterConectado = false);
}
