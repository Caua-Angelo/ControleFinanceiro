using System.ComponentModel.DataAnnotations;

namespace ControleFinanceiro.Application.DTO.Usuario
{
    public class LembreteVencimentoSalvarDTO
    {
        // Aceita nulo para um corpo vazio ser recusado, em vez de desligar a opção.
        [Required(ErrorMessage = "Informe se o lembrete fica ligado.")]
        public bool? Ligado { get; set; }
    }

    public class DesligarLembreteDTO
    {
        [Required(ErrorMessage = LembreteVencimentoMensagens.LinkInvalido)]
        [MaxLength(200, ErrorMessage = LembreteVencimentoMensagens.LinkInvalido)]
        public string? Codigo { get; set; }
    }

    public static class LembreteVencimentoMensagens
    {
        public const string LinkInvalido = "Este link não vale. Para desligar o lembrete, entre no site e use o Perfil.";
    }
}
