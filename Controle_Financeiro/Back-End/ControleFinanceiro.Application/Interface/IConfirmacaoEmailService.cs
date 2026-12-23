namespace ControleFinanceiro.Application.Interfaces
{
    public enum ResultadoEnvioConfirmacao
    {
        Enviado,
        JaConfirmado,
        MuitosPedidos,
        Indisponivel,
    }

    public interface IConfirmacaoEmailService
    {
        Task<ResultadoEnvioConfirmacao> EnviarAsync(int usuarioId, CancellationToken cancellationToken = default);

        /// <summary>Envia o link do cadastro novo e apaga as contas novas que nunca confirmaram.</summary>
        Task ProcessarCadastroAsync(string email, CancellationToken cancellationToken = default);

        Task ConfirmarAsync(string token);
    }
}
