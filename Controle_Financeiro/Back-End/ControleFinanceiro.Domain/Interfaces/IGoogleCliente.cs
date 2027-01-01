namespace ControleFinanceiro.Domain.Interfaces
{
    /// <summary>Troca o código que o Google devolve ao navegador pela identidade da pessoa.</summary>
    public interface IGoogleCliente
    {
        bool Configurado { get; }

        /// <summary>A conta do Google, ou nulo quando ele não responde, recusa o código ou a identidade não confere.</summary>
        Task<ContaGoogle?> IdentificarAsync(PedidoGoogle pedido, CancellationToken cancellationToken);
    }

    /// <param name="Verificador">Segredo do PKCE: prova que o código foi pedido pelo mesmo navegador.</param>
    public record PedidoGoogle(string Codigo, string Verificador, string Nonce, string EnderecoDeVolta);

    /// <param name="Id">O "sub" do Google. Nunca muda, ao contrário do e-mail.</param>
    /// <param name="EmailGarantido">O Google responde pelo e-mail hoje: é Gmail ou Google Workspace.</param>
    public record ContaGoogle(string Id, string Email, string? Nome, bool EmailGarantido);
}
