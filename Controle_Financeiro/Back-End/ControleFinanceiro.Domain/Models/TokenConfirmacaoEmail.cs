using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Domain.Models
{
    public class TokenConfirmacaoEmail
    {
        public int Id { get; private set; }
        public int UsuarioId { get; private set; }
        public Usuario Usuario { get; private set; } = null!;
        public string HashToken { get; private set; } = null!;
        public DateTime CriadoEm { get; private set; }
        public DateTime ExpiraEm { get; private set; }
        public DateTime? UsadoEm { get; private set; }

        /// <summary>Preenchido só no link de troca: o e-mail que a conta passa a ter quando ele é confirmado.</summary>
        public string? NovoEmail { get; private set; }

        protected TokenConfirmacaoEmail() { }

        public TokenConfirmacaoEmail(int usuarioId, string hashToken, DateTime criadoEm, DateTime expiraEm, string? novoEmail = null)
        {
            DomainExceptionValidation.When(usuarioId <= 0, "O token precisa de um usuário.");
            DomainExceptionValidation.When(string.IsNullOrWhiteSpace(hashToken), "O hash do token não pode ser vazio.");
            DomainExceptionValidation.When(expiraEm <= criadoEm, "A validade do token precisa ser posterior à criação.");

            UsuarioId = usuarioId;
            HashToken = hashToken;
            CriadoEm = criadoEm;
            ExpiraEm = expiraEm;
            NovoEmail = novoEmail;
        }

        public bool EstaValido(DateTime agora) => UsadoEm is null && agora < ExpiraEm;

        public void MarcarComoUsado(DateTime agora)
        {
            DomainExceptionValidation.When(!EstaValido(agora), "Este link não vale mais: ele venceu ou já foi usado.");
            UsadoEm = agora;
        }
    }
}
