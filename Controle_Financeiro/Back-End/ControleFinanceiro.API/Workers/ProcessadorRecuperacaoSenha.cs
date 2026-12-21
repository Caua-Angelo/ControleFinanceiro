using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;

namespace ControleFinanceiro.API.Workers
{
    public class ProcessadorRecuperacaoSenha : BackgroundService
    {
        private readonly FilaRecuperacaoSenha _fila;
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<ProcessadorRecuperacaoSenha> _logger;

        public ProcessadorRecuperacaoSenha(
            FilaRecuperacaoSenha fila,
            IServiceScopeFactory scopeFactory,
            ILogger<ProcessadorRecuperacaoSenha> logger)
        {
            _fila = fila;
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            await foreach (var email in _fila.LerTodosAsync(stoppingToken))
            {
                await ProcessarAsync(email, stoppingToken);
            }
        }

        public async Task ProcessarAsync(string email, CancellationToken cancellationToken)
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var servico = scope.ServiceProvider.GetRequiredService<IRecuperacaoSenhaService>();
                await servico.SolicitarAsync(email, cancellationToken);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                _logger.LogError("Falha ao processar um pedido de recuperação de senha: {Erro}", ex.GetType().Name);
            }
        }
    }
}
