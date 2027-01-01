namespace ControleFinanceiro.Application.Interfaces
{
    public enum ResultadoEnvioConfirmacao
    {
        Enviado,
        JaConfirmado,
        MuitosPedidos,
        MuitosPedidosNoDia,
        Indisponivel,
    }

    public interface IConfirmacaoEmailService
    {
        Task<ResultadoEnvioConfirmacao> EnviarAsync(int usuarioId, CancellationToken cancellationToken = default);

        /// <summary>Envia ao e-mail novo o link que conclui a troca. Até lá, a conta continua com o e-mail atual.</summary>
        Task<ResultadoEnvioConfirmacao> SolicitarTrocaAsync(int usuarioId, string novoEmail, string senha, CancellationToken cancellationToken = default);

        /// <summary>Envia o link do cadastro novo e apaga as contas novas que nunca confirmaram.</summary>
        Task ProcessarCadastroAsync(string email, CancellationToken cancellationToken = default);

        /// <summary>Confirma o e-mail da conta ou, no link de troca, passa a conta para o e-mail novo.</summary>
        Task ConfirmarAsync(string token);
    }
}
