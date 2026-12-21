using System.Threading.Channels;

namespace ControleFinanceiro.Application.Services
{
    /// <summary>
    /// Fila em memória dos pedidos de recuperação. O endpoint só enfileira e responde na hora,
    /// para o tempo de resposta não depender de o e-mail ter conta nem do envio.
    /// </summary>
    public class FilaRecuperacaoSenha
    {
        private readonly Channel<string> _canal = Channel.CreateBounded<string>(
            new BoundedChannelOptions(1000) { FullMode = BoundedChannelFullMode.DropWrite });

        public bool Enfileirar(string email) => _canal.Writer.TryWrite(email);

        public IAsyncEnumerable<string> LerTodosAsync(CancellationToken cancellationToken) =>
            _canal.Reader.ReadAllAsync(cancellationToken);
    }
}
