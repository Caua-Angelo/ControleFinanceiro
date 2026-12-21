using System.Text.Json;
using System.Threading.RateLimiting;
using ControleFinanceiro.Application.Services;

namespace ControleFinanceiro.API.Seguranca
{
    public static class LimitesRecuperacaoSenha
    {
        public const string PoliticaPedido = "recuperacao-pedido";
        public const string PoliticaTroca = "recuperacao-troca";

        public static IServiceCollection AddLimitesRecuperacaoSenha(this IServiceCollection services, IConfiguration config)
        {
            var janela = TimeSpan.FromMinutes(config.GetValue("RecuperacaoSenha:JanelaMinutos", 15));
            var pedidos = config.GetValue("RecuperacaoSenha:LimitePedidosPorIp", 5);
            var trocas = config.GetValue("RecuperacaoSenha:LimiteTrocasPorIp", 10);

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

                options.AddPolicy(PoliticaPedido, http => Particao(http, pedidos, janela));
                options.AddPolicy(PoliticaTroca, http => Particao(http, trocas, janela));
            });

            return services;
        }

        private static RateLimitPartition<string> Particao(HttpContext http, int limite, TimeSpan janela) =>
            RateLimitPartition.GetFixedWindowLimiter(
                http.Connection.RemoteIpAddress?.ToString() ?? "desconhecido",
                _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = limite,
                    Window = janela,
                    QueueLimit = 0,
                });
    }
}
