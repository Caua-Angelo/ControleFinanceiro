using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;
using System.Security.Claims;

namespace ControleFinanceiro.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/transacoes")]
    public class TransacaoController : ControllerBase
    {
        private readonly ITransacaoService _transacaoService;

        public TransacaoController(ITransacaoService transacaoService)
        {
            _transacaoService = transacaoService;
        }

        // GET /api/transacoes
        [HttpGet]
        [SwaggerOperation(
            Summary = "Lista todas as transações do usuário autenticado",
            Description = "Retorna todas as transações associadas ao usuário logado, identificado pelo token JWT.",
            OperationId = "ListarTransacoesUsuarioLogado")]
        public async Task<ActionResult<IEnumerable<TransacaoConsultarDTO>>> Get()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var transacoes = await _transacaoService.ListByUserAsync(userId);

            return Ok(transacoes);
        }

        // GET /api/transacoes/{id}
        [HttpGet("{id:int}")]
        [SwaggerOperation(
            Summary = "Consulta uma transação por ID",
            Description = "Retorna uma transação específica pertencente ao usuário autenticado.",
            OperationId = "ConsultarTransacaoPorId")]
        public async Task<ActionResult<TransacaoConsultarDTO>> GetById(int id)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var transacao = await _transacaoService.GetByIdAsync(id, userId);

            return Ok(transacao);
        }

        // POST /api/transacoes
        [HttpPost]
        [SwaggerOperation(
            Summary = "Cria uma nova transação",
            Description = "Cria uma nova transação associada automaticamente ao usuário autenticado via JWT.",
            OperationId = "CriarTransacao")]
        public async Task<ActionResult<TransacaoConsultarDTO>> Post(
            [FromBody] TransacaoCriarDTO dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var transacao = await _transacaoService.AddAsync(dto, userId);

            return CreatedAtAction(
                nameof(GetById),
                new { id = transacao.Id },
                transacao
            );
        }

        // POST /api/transacoes/importar
        [HttpPost("importar")]
        [SwaggerOperation(
            Summary = "Importa as linhas escolhidas de um extrato",
            Description = "Grava todas as linhas ou nenhuma. As que já foram importadas nesta conta são ignoradas.",
            OperationId = "ImportarTransacoes")]
        public async Task<ActionResult<TransacoesImportadasDTO>> Importar(
            [FromBody] TransacoesImportarDTO dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            return Ok(await _transacaoService.ImportarAsync(dto, userId));
        }

        // PUT /api/transacoes/{id}
        [HttpPut("{id:int}")]
        [SwaggerOperation(
            Summary = "Atualiza uma transação existente",
            Description = "Atualiza uma transação pertencente ao usuário autenticado.",
            OperationId = "AtualizarTransacao")]
        public async Task<ActionResult<TransacaoConsultarDTO>> Put(
            int id,
            [FromBody] TransacaoAtualizarDTO dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var transacao = await _transacaoService.UpdateAsync(id, dto, userId);

            return Ok(transacao);
        }

        // POST /api/transacoes/excluir
        [HttpPost("excluir")]
        [SwaggerOperation(
            Summary = "Exclui várias transações",
            Description = "Exclui de 1 a 500 transações da conta, todas ou nenhuma. Uma de outra conta recusa o pedido inteiro.",
            OperationId = "ExcluirTransacoes")]
        public async Task<IActionResult> ExcluirVarias([FromBody] TransacoesExcluirDTO dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            await _transacaoService.ExcluirVariasAsync(dto, userId);

            return NoContent();
        }

        // PUT /api/transacoes/categoria
        [HttpPut("categoria")]
        [SwaggerOperation(
            Summary = "Troca a categoria de várias transações",
            Description = "Põe a mesma categoria em 1 a 500 transações da conta, em todas ou em nenhuma. A categoria precisa ser do tipo de cada uma.",
            OperationId = "TrocarCategoriaTransacoes")]
        public async Task<IActionResult> TrocarCategoria([FromBody] TransacoesTrocarCategoriaDTO dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            await _transacaoService.TrocarCategoriaAsync(dto, userId);

            return NoContent();
        }

        // DELETE /api/transacoes/{id}
        [HttpDelete("{id:int}")]
        [SwaggerOperation(
            Summary = "Exclui uma transação",
            Description = "Remove uma transação pertencente ao usuário autenticado.",
            OperationId = "ExcluirTransacao")]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            await _transacaoService.DeleteAsync(id, userId);

            return NoContent();
        }
    }
}