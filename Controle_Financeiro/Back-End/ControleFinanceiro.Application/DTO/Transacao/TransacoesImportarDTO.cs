namespace ControleFinanceiro.Application.DTO.Transacao
{
    /// <summary>Linhas de um extrato que a pessoa conferiu e escolheu lançar.</summary>
    public class TransacoesImportarDTO
    {
        public List<LinhaImportarDTO> Linhas { get; set; } = [];
    }

    public class LinhaImportarDTO : TransacaoCriarDTO
    {
        /// <summary>Resumo SHA-256 da linha do extrato, em hexadecimal minúsculo.</summary>
        public string Identificador { get; set; } = string.Empty;
    }

    public class TransacoesImportadasDTO
    {
        public int Importadas { get; set; }

        /// <summary>Linhas que já tinham sido importadas e ficaram de fora.</summary>
        public int Repetidas { get; set; }
    }
}
