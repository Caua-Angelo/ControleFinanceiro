namespace ControleFinanceiro.Application.Services
{
    /// <summary>Ajustável pela seção LembretesVencimento (LembretesVencimento__TetoDiario, por exemplo).</summary>
    public class LembreteVencimentoOpcoes
    {
        public const string Secao = "LembretesVencimento";

        /// <summary>Liga a conferência de hora em hora. Os testes a desligam.</summary>
        public bool Ligado { get; set; } = true;

        /// <summary>
        /// E-mails de lembrete por dia, somando todas as contas. Guarda envios do plano do Brevo
        /// para a confirmação de e-mail e a recuperação de senha.
        /// </summary>
        public int TetoDiario { get; set; } = 100;

        public int DiasAntes { get; set; } = 3;

        /// <summary>Primeira e última hora da conferência, no horário de Brasília.</summary>
        public int PrimeiraHora { get; set; } = 8;
        public int UltimaHora { get; set; } = 20;

        /// <summary>
        /// Em produção, liga sozinho; fora dela, só com LembretesVencimento:Ligado = true. Sem SMTP, nunca:
        /// o envio pelo log marcaria o lembrete como enviado sem mandar nada.
        /// </summary>
        public static bool DeveLigar(bool producao, string? configurado, bool temSmtp)
        {
            if (!temSmtp)
                return false;
            if (bool.TryParse(configurado, out var ligado))
                return ligado;
            return producao;
        }

        public string FrontendBaseUrl { get; set; } = "http://localhost:5173";

        /// <summary>Assina o link de desligar. Vem da chave do login (Jwt:Key).</summary>
        public string ChaveDoLink { get; set; } = string.Empty;
    }
}
