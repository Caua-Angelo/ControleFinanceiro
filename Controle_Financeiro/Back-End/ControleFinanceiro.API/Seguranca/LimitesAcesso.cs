using System.Net;
using System.Net.Sockets;
using System.Text.Json;
using System.Threading.RateLimiting;
using ControleFinanceiro.Application.Services;

namespace ControleFinanceiro.API.Seguranca
{
    /// <summary>
    /// Limites por IP das rotas abertas de /api/auth. As contagens ficam na memória da API.
    /// </summary>
    public static class LimitesAcesso
    {
        public const string PoliticaLogin = "login";
        public const string PoliticaCadastro = "cadastro";
        public const string PoliticaPedido = "recuperacao-pedido";
        public const string PoliticaTroca = "recuperacao-troca";
        public const string PoliticaConfirmacao = "confirmacao-email";

        public static IServiceCollection AddLimitesAcesso(this IServiceCollection services, IConfiguration config)
        {
            var janela = TimeSpan.FromMinutes(config.GetValue("RecuperacaoSenha:JanelaMinutos", 15));
            var pedidos = config.GetValue("RecuperacaoSenha:LimitePedidosPorIp", 5);
            var trocas = config.GetValue("RecuperacaoSenha:LimiteTrocasPorIp", 10);

            var janelaAcesso = TimeSpan.FromMinutes(config.GetValue("LimitesAcesso:JanelaMinutos", 15));
            var logins = config.GetValue("LimitesAcesso:LoginsPorIp", 10);
            var cadastros = config.GetValue("LimitesAcesso:CadastrosPorIp", 5);

            services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
                options.OnRejected = async (context, cancellationToken) =>
                {
                    context.HttpContext.Response.ContentType = "application/json";
                    await context.HttpContext.Response.WriteAsync(
                        JsonSerializer.Serialize(new { mensagem = RecuperacaoSenhaOpcoes.MensagemMuitasTentativas }),
                        cancellationToken);
                };

                options.AddPolicy(PoliticaLogin, http => Particao(http, logins, janelaAcesso));
                options.AddPolicy(PoliticaCadastro, http => Particao(http, cadastros, janelaAcesso));
                options.AddPolicy(PoliticaPedido, http => Particao(http, pedidos, janela));
                options.AddPolicy(PoliticaTroca, http => Particao(http, trocas, janela));
                options.AddPolicy(PoliticaConfirmacao, http => Particao(http, trocas, janela));
            });

            return services;
        }

        private static RateLimitPartition<string> Particao(HttpContext http, int limite, TimeSpan janela) =>
            RateLimitPartition.GetFixedWindowLimiter(
                ChaveDoIp(http.Connection.RemoteIpAddress),
                _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = limite,
                    Window = janela,
                    QueueLimit = 0,
                });

        /// <summary>
        /// Um mesmo acesso IPv6 costuma ter um bloco /64 inteiro, então o bloco conta como um IP só.
        /// </summary>
        public static string ChaveDoIp(IPAddress? ip)
        {
            if (ip is null)
                return "desconhecido";

            if (ip.IsIPv4MappedToIPv6)
                ip = ip.MapToIPv4();

            if (ip.AddressFamily != AddressFamily.InterNetworkV6)
                return ip.ToString();

            var bytes = ip.GetAddressBytes();
            Array.Clear(bytes, 8, 8);
            return $"{new IPAddress(bytes)}/64";
        }
    }
}
