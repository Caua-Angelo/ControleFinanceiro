namespace ControleFinanceiro.Application.Services
{
    public class ConfirmacaoEmailOpcoes
    {
        public const string Secao = "ConfirmacaoEmail";
        public const string CodigoNaoConfirmado = "EMAIL_NAO_CONFIRMADO";

        public const string MensagemNaoConfirmado = "Confirme seu e-mail para continuar.";
        public const string MensagemLinkInvalido = "Este link não vale mais: ele venceu ou já foi usado. Entre na sua conta para pedir outro.";
        public const string MensagemMuitosPedidos = "Você já pediu vários links. Olhe o spam ou tente de novo em uma hora.";
        public const string MensagemMuitosPedidosNoDia = "Você já pediu vários links hoje. Olhe o spam ou tente de novo amanhã.";
        /// <summary>Maior e-mail que existe na prática.</summary>
        public const int TamanhoMaximoEmail = 254;

        public const string MensagemSenhaIncorreta = "Senha incorreta.";
        public const string MensagemEmailInvalido = "O e-mail informado não é válido.";
        public const string MensagemMesmoEmail = "Este já é o e-mail da sua conta.";
        public const string MensagemEmailJaCadastrado = "Já existe uma conta com este e-mail. Entre nela ou use outro.";
        public const string MensagemEnvioIndisponivel = "Não conseguimos enviar o link agora. Tente de novo mais tarde.";

        /// <summary>Desligada, ninguém é bloqueado e o cadastro não envia link.</summary>
        public bool Obrigatoria { get; set; } = true;

        /// <summary>Teto de e-mails de confirmação em 24 horas, para sobrar cota do Brevo para a recuperação de senha.</summary>
        public int LimiteDiario { get; set; } = 200;

        public int MaxPorContaPorHora { get; set; } = 3;
        public int MaxPorContaPorDia { get; set; } = 5;
        public int ValidadeHoras { get; set; } = 24;
        public int DiasParaApagarConta { get; set; } = 7;
    }
}
