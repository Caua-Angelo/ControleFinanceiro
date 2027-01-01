using System.Globalization;
using System.Net;
using System.Net.Sockets;
using System.Text.Json;
using System.Threading.RateLimiting;
using ControleFinanceiro.Application.Services;
using Microsoft.AspNetCore.RateLimiting;

namespace ControleFinanceiro.API.Seguranca
{
    /// <summary>Rota que manda link de confirmação: soma no limite de 24 horas de cada IP.</summary>
    [AttributeUsage(AttributeTargets.Method)]
    public sealed class ContaNoLimiteDoDiaAttribute : Attribute;

    /// <summary>
    /// Limites por IP das rotas abertas e limite de uso por conta nas outras.
    /// As contagens ficam na memória da API.
    /// </summary>
    public static class LimitesAcesso
    {
        public const string PoliticaLogin = "login";
        public const string PoliticaGoogle = "login-google";
        public const string PoliticaCadastro = "cadastro";
        public const string PoliticaPedido = "recuperacao-pedido";
        public const string PoliticaTroca = "recuperacao-troca";
        public const string PoliticaConfirmacao = "confirmacao-email";
        public const string PoliticaContato = "contato";

        public static IServiceCollection AddLimitesAcesso(this IServiceCollection services, IConfiguration config)
        {
            var janela = TimeSpan.FromMinutes(config.GetValue("RecuperacaoSenha:JanelaMinutos", 15));
            var pedidos = config.GetValue("RecuperacaoSenha:LimitePedidosPorIp", 5);
            var trocas = config.GetValue("RecuperacaoSenha:LimiteTrocasPorIp", 10);

            var janelaAcesso = TimeSpan.FromMinutes(config.GetValue("LimitesAcesso:JanelaMinutos", 15));
            var logins = config.GetValue("LimitesAcesso:LoginsPorIp", 10);
            var cadastros = config.GetValue("LimitesAcesso:CadastrosPorIp", 5);
            var confirmacoesNoDia = config.GetValue("LimitesAcesso:ConfirmacoesPorIpPorDia", 20);
            var contatos = config.GetValue("LimitesAcesso:ContatosPorIp", 5);

            var uso = config.GetSection(LimitesUsoOpcoes.Secao).Get<LimitesUsoOpcoes>() ?? new LimitesUsoOpcoes();

            services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
                options.GlobalLimiter = PartitionedRateLimiter.CreateChained(
                    LimiteUso.Criar(uso),
                    PartitionedRateLimiter.Create<HttpContext, string>(http =>
                        http.GetEndpoint()?.Metadata.GetMetadata<ContaNoLimiteDoDiaAttribute>() is null
                            ? RateLimitPartition.GetNoLimiter(string.Empty)
                            : Particao(http, confirmacoesNoDia, TimeSpan.FromDays(1))));
                options.OnRejected = async (context, cancellationToken) =>
                {
                    if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var espera))
                        context.HttpContext.Response.Headers.RetryAfter =
                            ((long)Math.Ceiling(espera.TotalSeconds)).ToString(CultureInfo.InvariantCulture);

                    // As rotas com política própria são as limitadas por IP.
                    var limitePorIp = context.HttpContext.GetEndpoint()?.Metadata.GetMetadata<EnableRateLimitingAttribute>() is not null;
                    var mensagem = espera > janelaAcesso && espera > janela
                        ? RecuperacaoSenhaOpcoes.MensagemTenteMaisTarde
                        : limitePorIp
                        ? RecuperacaoSenhaOpcoes.MensagemMuitasTentativas
                        : LimitesUsoOpcoes.MensagemMuitasAcoes;

                    context.HttpContext.Response.ContentType = "application/json";
                    await context.HttpContext.Response.WriteAsync(
                        JsonSerializer.Serialize(new { mensagem }),
                        cancellationToken);
                };

                options.AddPolicy(PoliticaLogin, http => Particao(http, logins, janelaAcesso));
                options.AddPolicy(PoliticaGoogle, http => Particao(http, logins, janelaAcesso));
                options.AddPolicy(PoliticaCadastro, http => Particao(http, cadastros, janelaAcesso));
                options.AddPolicy(PoliticaPedido, http => Particao(http, pedidos, janela));
                options.AddPolicy(PoliticaTroca, http => Particao(http, trocas, janela));
                options.AddPolicy(PoliticaConfirmacao, http => Particao(http, trocas, janela));
                options.AddPolicy(PoliticaContato, http => Particao(http, contatos, janelaAcesso));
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
