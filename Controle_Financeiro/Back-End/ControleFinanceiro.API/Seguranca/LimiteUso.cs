using System.Security.Claims;
using System.Threading.RateLimiting;
using ControleFinanceiro.Application.Services;

namespace ControleFinanceiro.API.Seguranca
{
    /// <summary>
    /// Velocidade máxima de cada conta. Vale para todas as rotas, inclusive as que forem criadas depois.
    /// Requisição sem login não entra na contagem: as rotas abertas têm limite por IP.
    /// </summary>
    public static class LimiteUso
    {
        public static PartitionedRateLimiter<HttpContext> Criar(LimitesUsoOpcoes limites) =>
            PartitionedRateLimiter.CreateChained(
                PorConta(limites.RequisicoesPorMinuto, _ => true),
                PorConta(limites.GravacoesPorMinuto, EhGravacao));

        private static PartitionedRateLimiter<HttpContext> PorConta(int limite, Func<HttpContext, bool> conta) =>
            PartitionedRateLimiter.Create<HttpContext, string>(http =>
            {
                var usuarioId = http.User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (usuarioId is null || !conta(http))
                    return RateLimitPartition.GetNoLimiter(string.Empty);

                return RateLimitPartition.GetFixedWindowLimiter(usuarioId, _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = limite,
                    Window = TimeSpan.FromMinutes(1),
                    QueueLimit = 0,
                });
            });

        private static bool EhGravacao(HttpContext http)
        {
            var metodo = http.Request.Method;
            return HttpMethods.IsPost(metodo) || HttpMethods.IsPut(metodo)
                || HttpMethods.IsPatch(metodo) || HttpMethods.IsDelete(metodo);
        }
    }
}
