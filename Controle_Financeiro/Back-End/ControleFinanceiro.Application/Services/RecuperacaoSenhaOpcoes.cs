namespace ControleFinanceiro.Application.Services
{
    public class RecuperacaoSenhaOpcoes
    {
        public const string MensagemNeutra = "Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.";
        public const string MensagemLinkInvalido = "Este link não vale mais: ele venceu ou já foi usado. Peça um novo.";
        public const string MensagemSenhaCurta = "A senha precisa ter no mínimo 8 caracteres.";
        public const string MensagemMuitasTentativas = "Muitas tentativas. Tente de novo em alguns minutos.";
        public const string MensagemTenteMaisTarde = "Muitas tentativas. Tente de novo mais tarde.";

        public string FrontendBaseUrl { get; set; } = "http://localhost:5173";
        public int ValidadeMinutos { get; set; } = 30;
        public int MaxPedidosPorEmailPorHora { get; set; } = 3;
    }
}
