using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace ControleFinanceiro.API.Controllers
{
    /// <summary>Resposta das rotas que enviam link de confirmação ou de troca de e-mail.</summary>
    internal static class RespostaEnvioLink
    {
        public static IActionResult De(ResultadoEnvioConfirmacao resultado) => resultado switch
        {
            ResultadoEnvioConfirmacao.MuitosPedidos => MuitosPedidos(ConfirmacaoEmailOpcoes.MensagemMuitosPedidos),
            ResultadoEnvioConfirmacao.MuitosPedidosNoDia => MuitosPedidos(ConfirmacaoEmailOpcoes.MensagemMuitosPedidosNoDia),
            ResultadoEnvioConfirmacao.Indisponivel => MuitosPedidos(ConfirmacaoEmailOpcoes.MensagemEnvioIndisponivel),
            _ => new NoContentResult(),
        };

        private static ObjectResult MuitosPedidos(string mensagem) =>
            new(new { mensagem }) { StatusCode = StatusCodes.Status429TooManyRequests };
    }
}
