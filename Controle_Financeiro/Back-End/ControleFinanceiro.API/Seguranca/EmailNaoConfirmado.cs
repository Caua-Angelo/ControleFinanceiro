using ControleFinanceiro.Application.Services;
using Microsoft.AspNetCore.Authorization;

namespace ControleFinanceiro.API.Seguranca
{
    /// <summary>Rota com login que funciona mesmo sem o e-mail confirmado.</summary>
    [AttributeUsage(AttributeTargets.Method)]
    public sealed class PermiteEmailNaoConfirmadoAttribute : Attribute;

    /// <summary>
    /// Enquanto o e-mail da conta não for confirmado, recusa todas as rotas com login, menos as marcadas
    /// com [PermiteEmailNaoConfirmado]. Rota nova já nasce bloqueada.
    /// </summary>
    public static class EmailNaoConfirmado
    {
        /// <summary>Incluída por VersaoSessaoJwt a cada requisição; não vai no JWT, então a confirmação vale na hora.</summary>
        public const string Claim = "email_nao_confirmado";

        public static IApplicationBuilder UseBloqueioEmailNaoConfirmado(this IApplicationBuilder app) =>
            app.Use(async (context, next) =>
            {
                var rota = context.GetEndpoint()?.Metadata;
                if (!context.User.HasClaim(c => c.Type == Claim)
                    || rota?.GetMetadata<IAuthorizeData>() is null
                    || rota.GetMetadata<PermiteEmailNaoConfirmadoAttribute>() is not null)
                {
                    await next(context);
                    return;
                }

                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                await context.Response.WriteAsJsonAsync(new
                {
                    mensagem = ConfirmacaoEmailOpcoes.MensagemNaoConfirmado,
                    codigo = ConfirmacaoEmailOpcoes.CodigoNaoConfirmado,
                });
            });
    }
}
