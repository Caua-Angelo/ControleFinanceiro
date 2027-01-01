using System.Security.Claims;
using ControleFinanceiro.Domain.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace ControleFinanceiro.API.Seguranca
{
    /// <summary>
    /// Só responde à conta de Admin:Email. Para as outras, e sem essa configuração, responde 404,
    /// como se a rota não existisse. Use junto com [Authorize].
    /// </summary>
    [AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
    public sealed class SomenteDonoAttribute : Attribute, IAuthorizationFilter
    {
        public void OnAuthorization(AuthorizationFilterContext context)
        {
            var dono = EmailDoDono(context.HttpContext.RequestServices.GetRequiredService<IConfiguration>());
            var email = Usuario.NormalizarEmail(context.HttpContext.User.FindFirstValue(ClaimTypes.Email));

            if (dono.Length == 0 || email != dono)
                context.Result = new NotFoundObjectResult(new { mensagem = "Página não encontrada." });
        }

        /// <summary>Vazio quando a configuração falta.</summary>
        public static string EmailDoDono(IConfiguration config) => Usuario.NormalizarEmail(config["Admin:Email"]);
    }
}
