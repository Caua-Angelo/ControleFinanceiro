namespace ControleFinanceiro.Application.DTO.Admin
{
    /// <summary>As duas provas para excluir a conta de outra pessoa.</summary>
    public class ExcluirContaDoUsuarioDTO
    {
        /// <summary>O e-mail da conta que será excluída.</summary>
        public string Email { get; set; } = string.Empty;

        /// <summary>A senha de quem cuida do site.</summary>
        public string Senha { get; set; } = string.Empty;
    }
}
