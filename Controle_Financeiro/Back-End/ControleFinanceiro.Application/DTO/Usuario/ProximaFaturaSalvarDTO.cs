using System.ComponentModel.DataAnnotations;

namespace ControleFinanceiro.Application.DTO.Usuario
{
    public class ProximaFaturaSalvarDTO
    {
        // Aceita nulo para um corpo vazio ser recusado, em vez de desligar a opção.
        [Required(ErrorMessage = "Informe se a opção fica ligada.")]
        public bool? Mostrar { get; set; }
    }
}
