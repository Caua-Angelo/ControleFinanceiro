namespace ControleFinanceiro.Application.Interfaces
{
    public enum ResultadoEnvioSenha
    {
        Enviado,
        MuitosPedidos,
        Falhou,
    }

    public interface IRecuperacaoSenhaService
    {
        Task SolicitarAsync(string email, CancellationToken cancellationToken = default);

        /// <summary>
        /// Envia o link à conta e diz o que aconteceu. Só para o dono do site, que já vê as contas:
        /// no pedido público, a resposta é sempre a mesma.
        /// </summary>
        Task<ResultadoEnvioSenha> EnviarParaContaAsync(int usuarioId, CancellationToken cancellationToken = default);

        Task RedefinirAsync(string token, string novaSenha);
    }
}
