using ControleFinanceiro.Domain.Interfaces;
using Microsoft.Extensions.Logging;

namespace ControleFinanceiro.Test.Support;

public sealed class ListaLogger<T> : ILogger<T>
{
    public List<string> Mensagens { get; } = new();

    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel logLevel) => true;

    public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter)
    {
        lock (Mensagens)
            Mensagens.Add(formatter(state, exception));
    }

    public string Tudo
    {
        get { lock (Mensagens) return string.Join("\n", Mensagens); }
    }
}

public sealed class RelogioFixo : TimeProvider
{
    public DateTimeOffset Agora { get; set; }

    public RelogioFixo(DateTimeOffset agora) => Agora = agora;

    public override DateTimeOffset GetUtcNow() => Agora;

    public void Avancar(TimeSpan tempo) => Agora = Agora.Add(tempo);
}

public sealed class EmailSenderFalso : IEmailSender
{
    public List<(string Destinatario, string Nome, string Link)> Enviados { get; } = new();
    public List<string> AvisosDeTroca { get; } = new();
    public bool Falhar { get; set; }
    public bool FalharAviso { get; set; }

    public Task EnviarLinkRecuperacaoSenhaAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default)
    {
        if (Falhar)
            throw new System.Net.Mail.SmtpException("provedor fora do ar");
        lock (Enviados)
            Enviados.Add((destinatario, nome, link));
        return Task.CompletedTask;
    }

    public Task EnviarLinkConfirmacaoEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default) =>
        EnviarLinkRecuperacaoSenhaAsync(destinatario, nome, link, cancellationToken);

    public Task EnviarLinkTrocaEmailAsync(string destinatario, string nome, string link, CancellationToken cancellationToken = default) =>
        EnviarLinkRecuperacaoSenhaAsync(destinatario, nome, link, cancellationToken);

    public Task EnviarAvisoTrocaEmailAsync(string destinatario, string nome, CancellationToken cancellationToken = default)
    {
        if (FalharAviso)
            throw new System.Net.Mail.SmtpException("provedor fora do ar");
        lock (AvisosDeTroca)
            AvisosDeTroca.Add(destinatario);
        return Task.CompletedTask;
    }

    public List<(string Destinatario, LembreteDeVencimento Lembrete)> Lembretes { get; } = new();
    public bool FalharLembrete { get; set; }

    public Task EnviarLembreteVencimentoAsync(string destinatario, string nome, LembreteDeVencimento lembrete, CancellationToken cancellationToken = default)
    {
        if (FalharLembrete)
            throw new System.Net.Mail.SmtpException("provedor fora do ar");
        lock (Lembretes)
            Lembretes.Add((destinatario, lembrete));
        return Task.CompletedTask;
    }

    public List<(string Destinatario, MensagemDeContato Contato)> Contatos { get; } = new();
    public bool FalharContato { get; set; }

    public Task EnviarContatoAsync(string destinatario, MensagemDeContato contato, CancellationToken cancellationToken = default)
    {
        if (FalharContato)
            throw new System.Net.Mail.SmtpException("provedor fora do ar");
        lock (Contatos)
            Contatos.Add((destinatario, contato));
        return Task.CompletedTask;
    }

    public string UltimoToken()
    {
        lock (Enviados)
        {
            var link = Enviados[^1].Link;
            return link[(link.IndexOf("token=", StringComparison.Ordinal) + 6)..];
        }
    }
}
