namespace ControleFinanceiro.Application.Services
{
    public class LoginGoogleOpcoes
    {
        /// <summary>Tela do site para onde o Google devolve a pessoa.</summary>
        public const string TelaDeVolta = "/entrar-google";

        public const string MensagemFalha = "Não foi possível entrar pelo Google. Tente de novo ou use a sua senha.";
        public const string MensagemDesligado = "O login pelo Google não está disponível.";
        public const string MensagemUseASenha = "Já existe uma conta com este e-mail. Entre com a sua senha.";
        public const string MensagemSemSenha = "Sua conta ainda não tem senha. Crie uma no Perfil.";

        /// <summary>Sites que podem pedir o login, sem barra no fim.</summary>
        public IReadOnlyCollection<string> Sites { get; init; } = [];
    }
}
