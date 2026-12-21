namespace ControleFinanceiro.Application.DTO.RecuperacaoSenha
{
    public class EsqueciSenhaRequestDTO
    {
        public string Email { get; set; } = string.Empty;
    }

    public class RedefinirSenhaRequestDTO
    {
        public string Token { get; set; } = string.Empty;
        public string NovaSenha { get; set; } = string.Empty;
    }
}
