using ControleFinanceiro.Application.DTO.Admin;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.API.Seguranca;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace ControleFinanceiro.API.Controllers
{
    /// <summary>A página Usuários, só do dono do site.</summary>
    [Authorize]
    [SomenteDono]
    [ApiController]
    [Route("api/admin/usuarios")]
    public class AdminUsuariosController : ControllerBase
    {
        private const string MuitosLinks = "Esta conta já recebeu vários links. Tente de novo em uma hora.";
        private const string NaoEnviado = "O link não foi enviado. Tente de novo mais tarde.";

        private readonly IUsuarioRepository _usuarios;
        private readonly IConfirmacaoEmailService _confirmacao;
        private readonly IRecuperacaoSenhaService _senha;
        private readonly IConfiguration _config;
        private readonly ILogger<AdminUsuariosController> _logger;

        public AdminUsuariosController(
            IUsuarioRepository usuarios,
            IConfirmacaoEmailService confirmacao,
            IRecuperacaoSenhaService senha,
            IConfiguration config,
            ILogger<AdminUsuariosController> logger)
        {
            _usuarios = usuarios;
            _confirmacao = confirmacao;
            _senha = senha;
            _config = config;
            _logger = logger;
        }

        [HttpGet]
        [SwaggerOperation(
         Summary = "Lista as contas do site",
         Description = "Só para a conta de Admin:Email; as outras recebem 404. Não leva valores nem lançamentos, só a quantidade.",
         OperationId = "ListarContas")]
        public async Task<ActionResult<IEnumerable<ContaConsultarDTO>>> Listar(CancellationToken cancellationToken)
        {
            var dono = SomenteDonoAttribute.EmailDoDono(_config);
            var contas = await _usuarios.ListarContasAsync(cancellationToken);

            Response.Headers.CacheControl = "no-store";
            return Ok(contas
                .Select(c => new ContaConsultarDTO(
                    c.Id, c.Nome, c.Email, c.CriadoEm, c.EmailConfirmado, c.TemSenha, c.EntraComGoogle, c.Lancamentos,
                    Dono: Usuario.NormalizarEmail(c.Email) == dono))
                .OrderByDescending(c => c.Dono));
        }

        [HttpPost("{id:int}/confirmacao")]
        [SwaggerOperation(
         Summary = "Reenvia o link de confirmação de e-mail",
         Description = "O link vai para o e-mail da conta e conta nos mesmos limites dos pedidos da pessoa.",
         OperationId = "ReenviarConfirmacaoDaConta")]
        public async Task<IActionResult> ReenviarConfirmacao(int id)
        {
            await ConferirContaAsync(id);

            // Sem o cancelamento da requisição, como nos pedidos da própria pessoa.
            var resultado = await _confirmacao.EnviarAsync(id);
            Registrar("confirmação", id, resultado);
            return resultado switch
            {
                ResultadoEnvioConfirmacao.Enviado => NoContent(),
                ResultadoEnvioConfirmacao.JaConfirmado => Conflict(new { mensagem = "Esta conta já confirmou o e-mail." }),
                ResultadoEnvioConfirmacao.MuitosPedidos or ResultadoEnvioConfirmacao.MuitosPedidosNoDia => Recusar(StatusCodes.Status429TooManyRequests, MuitosLinks),
                _ => Recusar(StatusCodes.Status502BadGateway, NaoEnviado),
            };
        }

        [HttpPost("{id:int}/senha")]
        [SwaggerOperation(
         Summary = "Envia o link de nova senha",
         Description = "O link vai para o e-mail da conta e não aparece na resposta. A senha atual vale até a pessoa usar o link.",
         OperationId = "EnviarSenhaDaConta")]
        public async Task<IActionResult> EnviarSenha(int id)
        {
            var resultado = await _senha.EnviarParaContaAsync(id);
            Registrar("senha", id, resultado);
            return resultado switch
            {
                ResultadoEnvioSenha.Enviado => NoContent(),
                ResultadoEnvioSenha.MuitosPedidos => Recusar(StatusCodes.Status429TooManyRequests, MuitosLinks),
                _ => Recusar(StatusCodes.Status502BadGateway, NaoEnviado),
            };
        }

        private async Task ConferirContaAsync(int id)
        {
            // A mensagem do serviço fala com a própria pessoa.
            if (await _usuarios.GetByIdAsync(id) is null)
                throw new Domain.Validation.NaoEncontradoException("Esta conta não existe mais.");
        }

        private void Registrar(string tipo, int id, Enum resultado) =>
            _logger.LogInformation("Link de {Tipo} pedido pelo dono para o usuário {UsuarioId}: {Resultado}.", tipo, id, resultado);

        private ObjectResult Recusar(int status, string mensagem) => StatusCode(status, new { mensagem });
    }
}
