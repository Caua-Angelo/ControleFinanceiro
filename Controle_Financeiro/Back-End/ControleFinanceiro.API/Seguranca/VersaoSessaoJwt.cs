using System.Security.Claims;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;

namespace ControleFinanceiro.API.Seguranca
{
    /// <summary>
    /// Recusa JWT emitidos antes da última troca de senha: a claim "sv" precisa ser igual
    /// à versão de sessão atual do usuário. Token sem "sv" (emitido antes desta mudança) conta como 0.
    /// </summary>
    public static class VersaoSessaoJwt
    {
        public const string ClaimVersao = "sv";

        public static async Task ValidarAsync(TokenValidatedContext context)
        {
            var id = context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(id, out var usuarioId))
            {
                context.Fail("Sessão inválida.");
                return;
            }

            var versaoToken = int.TryParse(context.Principal!.FindFirstValue(ClaimVersao), out var sv) ? sv : 0;
            var repositorio = context.HttpContext.RequestServices.GetRequiredService<IUsuarioRepository>();
            var sessao = await repositorio.GetSessaoAsync(usuarioId);

            if (sessao is null || sessao.Versao != versaoToken)
            {
                context.Fail("Sessão encerrada.");
                return;
            }

            var opcoes = context.HttpContext.RequestServices.GetRequiredService<ConfirmacaoEmailOpcoes>();
            if (opcoes.Obrigatoria && !sessao.EmailConfirmado)
                context.Principal!.AddIdentity(new ClaimsIdentity([new Claim(EmailNaoConfirmado.Claim, "1")]));
        }
    }
}
