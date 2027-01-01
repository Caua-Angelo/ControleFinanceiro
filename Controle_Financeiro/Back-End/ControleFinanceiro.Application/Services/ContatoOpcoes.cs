namespace ControleFinanceiro.Application.Services
{
    /// <summary>Página de contato, ajustável pela seção Contato (Contato__Email, por exemplo).</summary>
    public class ContatoOpcoes
    {
        public const string Secao = "Contato";

        public const int TamanhoDoNome = 100;
        public const int TamanhoDoEmail = 254;
        public const int TamanhoDaMensagem = 1000;

        /// <summary>Quem recebe as mensagens. É o mesmo endereço que a política de privacidade mostra.</summary>
        public string Email { get; set; } = "octapod.app@gmail.com";

        /// <summary>Somando todo mundo, para o contato não gastar os envios diários que a confirmação de e-mail e a senha também usam.</summary>
        public int LimiteDiario { get; set; } = 50;

        public string MensagemFalha => $"Não foi possível enviar agora. Tente de novo ou escreva para {Email}.";
        public string MensagemLimiteDiario => $"Recebemos muitas mensagens hoje. Escreva para {Email}.";
    }
}
