using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Application.Services
{
    public static class Senhas
    {
        /// <summary>Conta criada pelo Google não tem senha, e nenhuma senha confere com ela.</summary>
        public static bool Confere(string? senha, Usuario usuario) =>
            usuario.TemSenha && !string.IsNullOrEmpty(senha) && BCrypt.Net.BCrypt.Verify(senha, usuario.HashSenha);

        public static string MensagemDeRecusa(Usuario usuario) =>
            usuario.TemSenha ? ConfirmacaoEmailOpcoes.MensagemSenhaIncorreta : LoginGoogleOpcoes.MensagemSemSenha;
    }
}
