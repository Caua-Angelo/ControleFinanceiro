using ControleFinanceiro.Domain.Interfaces;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Support;

/// <summary>Google falso: o código enviado escolhe a conta que ele devolve.</summary>
public class GoogleFalso : IGoogleCliente
{
    public bool Configurado { get; set; } = true;
    public Dictionary<string, ContaGoogle> Contas { get; } = [];
    public PedidoGoogle? UltimoPedido { get; private set; }

    public Task<ContaGoogle?> IdentificarAsync(PedidoGoogle pedido, CancellationToken cancellationToken)
    {
        UltimoPedido = pedido;
        return Task.FromResult(Contas.GetValueOrDefault(pedido.Codigo));
    }
}

/// <summary>API de teste com a confirmação de e-mail ligada, e-mails falsos e o Google falso.</summary>
public class LoginGoogleFactory : ConfirmacaoEmailFactory
{
    public const string Site = "https://octapod.com.br";

    public GoogleFalso Google { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        base.ConfigureWebHost(builder);
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<IGoogleCliente>();
            services.AddSingleton<IGoogleCliente>(Google);
        });
    }

    public Task<HttpResponseMessage> EntrarAsync(ContaGoogle conta, bool manterConectado = false, HttpClient? client = null)
    {
        var codigo = Guid.NewGuid().ToString();
        Google.Contas[codigo] = conta;
        return (client ?? CreateClient()).PostAsJsonAsync("/api/auth/google",
            new { codigo, verificador = "v", nonce = "n", site = Site, manterConectado });
    }

    public HttpClient ComToken(string token)
    {
        var client = CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }
}
