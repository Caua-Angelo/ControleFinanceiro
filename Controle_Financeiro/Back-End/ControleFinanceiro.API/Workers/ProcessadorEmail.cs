using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;

namespace ControleFinanceiro.API.Workers
{
    public class ProcessadorEmail : BackgroundService
    {
        private readonly FilaEmail _fila;
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<ProcessadorEmail> _logger;

        public ProcessadorEmail(
            FilaEmail fila,
            IServiceScopeFactory scopeFactory,
            ILogger<ProcessadorEmail> logger)
        {
            _fila = fila;
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            await foreach (var pedido in _fila.LerTodosAsync(stoppingToken))
            {
                await ProcessarAsync(pedido, stoppingToken);
            }
        }

        public async Task ProcessarAsync(PedidoEmail pedido, CancellationToken cancellationToken)
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var servicos = scope.ServiceProvider;
                await (pedido.Tipo switch
                {
                    TipoEmail.Cadastro => servicos.GetRequiredService<IConfirmacaoEmailService>()
                        .ProcessarCadastroAsync(pedido.Email, cancellationToken),
                    _ => servicos.GetRequiredService<IRecuperacaoSenhaService>()
                        .SolicitarAsync(pedido.Email, cancellationToken),
                });
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                _logger.LogError("Falha ao processar um pedido de e-mail ({Tipo}): {Erro}", pedido.Tipo, ex.GetType().Name);
            }
        }
    }
}
