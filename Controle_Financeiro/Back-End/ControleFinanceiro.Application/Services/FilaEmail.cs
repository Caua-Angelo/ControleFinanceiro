using System.Threading.Channels;

namespace ControleFinanceiro.Application.Services
{
    public enum TipoEmail
    {
        RecuperacaoSenha,
        Cadastro,
    }

    public record PedidoEmail(TipoEmail Tipo, string Email);

    /// <summary>
    /// Fila em memória dos e-mails. O endpoint só enfileira e responde na hora, para o tempo de resposta
    /// não depender de o e-mail ter conta nem do envio.
    /// </summary>
    public class FilaEmail
    {
        private readonly Channel<PedidoEmail> _canal = Channel.CreateBounded<PedidoEmail>(
            new BoundedChannelOptions(1000) { FullMode = BoundedChannelFullMode.DropWrite });

        public bool Enfileirar(TipoEmail tipo, string email) => _canal.Writer.TryWrite(new PedidoEmail(tipo, email));

        public IAsyncEnumerable<PedidoEmail> LerTodosAsync(CancellationToken cancellationToken) =>
            _canal.Reader.ReadAllAsync(cancellationToken);
    }
}
