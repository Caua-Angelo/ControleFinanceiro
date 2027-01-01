namespace ControleFinanceiro.Application.DTO.Contato
{
    public class ContatoRequestDTO
    {
        public string? Nome { get; set; }
        public string? Email { get; set; }

        /// <summary>duvida, problema, sugestao ou conta.</summary>
        public string? Assunto { get; set; }
        public string? Mensagem { get; set; }
    }
}
