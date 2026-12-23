using ControleFinanceiro.Domain.Interfaces;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Support;

/// <summary>
/// API de teste com um IEmailSender falso, para ler o link "enviado" sem SMTP.
/// </summary>
public class RecuperacaoSenhaFactory : CustomWebApplicationFactory
{
    public EmailSenderFalso Email { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        base.ConfigureWebHost(builder);
        builder.ConfigureAppConfiguration((_, config) =>
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Frontend:BaseUrl"] = "https://site.test",
            }));
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<IEmailSender>();
            services.AddSingleton<IEmailSender>(Email);
        });
    }

    public HttpClient ClienteComIp(string ip)
    {
        var client = CreateClient();
        client.DefaultRequestHeaders.Add("CF-Connecting-IP", ip);
        return client;
    }

    public async Task CadastrarAsync(HttpClient client, string email, string senha)
    {
        var resposta = await client.PostAsJsonAsync("/api/auth/register", new
        {
            Nome = "Fulano",
            DataNascimento = new DateOnly(1990, 1, 1),
            Email = email,
            Senha = senha,
        });
        resposta.EnsureSuccessStatusCode();
    }

    public async Task<string> EsperarTokenAsync(string email, int quantidadeAntes)
    {
        for (var i = 0; i < 100; i++)
        {
            lock (Email.Enviados)
            {
                var doEmail = Email.Enviados.Where(e => e.Destinatario == email).ToList();
                if (doEmail.Count > quantidadeAntes)
                {
                    var link = doEmail[^1].Link;
                    return link[(link.IndexOf("token=", StringComparison.Ordinal) + 6)..];
                }
            }
            await Task.Delay(50);
        }
        throw new TimeoutException("O e-mail de recuperação não chegou.");
    }

    public int QuantidadeEnviada(string email)
    {
        lock (Email.Enviados)
            return Email.Enviados.Count(e => e.Destinatario == email);
    }
}

internal static class ServiceCollectionExtensions
{
    public static void RemoveAll<T>(this IServiceCollection services)
    {
        foreach (var descriptor in services.Where(d => d.ServiceType == typeof(T)).ToList())
            services.Remove(descriptor);
    }
}
