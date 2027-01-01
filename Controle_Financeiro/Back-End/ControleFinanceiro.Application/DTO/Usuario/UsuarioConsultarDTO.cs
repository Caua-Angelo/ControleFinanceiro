namespace ControleFinanceiro.Application.DTO.Usuario
{
    public class UsuarioConsultarDTO
    {
        public int Id { get; set; }
        public string Nome { get; set; } = string.Empty;
        public DateOnly? DataNascimento { get; set; }
        public string Email { get; set; } = string.Empty;
        public bool EmailConfirmado { get; set; }
        /// <summary>Falso em quem criou a conta pelo Google e ainda não criou uma senha.</summary>
        public bool TemSenha { get; set; }
        public string? Tema { get; set; }
        public string? Moeda { get; set; }
        public bool MostrarProximaFatura { get; set; }
        public bool LembreteVencimento { get; set; }

    }
}
