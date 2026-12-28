using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;

namespace ControleFinanceiro.API.Workers
{
    /// <summary>
    /// Confere de hora em hora, no horário comercial de Brasília, se há lembretes de vencimento para enviar.
    /// A API fica acordada pela chamada do Supabase (ManterApiAcordada.sql).
    /// </summary>
    public class LembreteVencimentoWorker : BackgroundService
    {
        private static readonly TimeSpan Brasilia = TimeSpan.FromHours(-3);

        private readonly IServiceScopeFactory _scopeFactory;
        private readonly LembreteVencimentoOpcoes _opcoes;
        private readonly TimeProvider _relogio;
        private readonly ILogger<LembreteVencimentoWorker> _logger;

        public LembreteVencimentoWorker(
            IServiceScopeFactory scopeFactory,
            LembreteVencimentoOpcoes opcoes,
            TimeProvider relogio,
            ILogger<LembreteVencimentoWorker> logger)
        {
            _scopeFactory = scopeFactory;
            _opcoes = opcoes;
            _relogio = relogio;
            _logger = logger;
        }

        public bool DentroDoHorario(DateTimeOffset agora)
        {
            var hora = agora.ToOffset(Brasilia).Hour;
            return hora >= _opcoes.PrimeiraHora && hora <= _opcoes.UltimaHora;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            if (!_opcoes.Ligado)
                return;

            try
            {
                // Espera a API terminar de subir antes da primeira conferência.
                await Task.Delay(TimeSpan.FromMinutes(2), _relogio, stoppingToken);
                using var timer = new PeriodicTimer(TimeSpan.FromHours(1), _relogio);
                do
                {
                    await ConferirAsync(stoppingToken);
                }
                while (await timer.WaitForNextTickAsync(stoppingToken));
            }
            catch (OperationCanceledException)
            {
                // A API está parando.
            }
        }

        public async Task ConferirAsync(CancellationToken cancellationToken)
        {
            if (!DentroDoHorario(_relogio.GetUtcNow()))
                return;
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var enviados = await scope.ServiceProvider.GetRequiredService<ILembreteVencimentoService>().EnviarAsync(cancellationToken);
                if (enviados > 0)
                    _logger.LogInformation("{Quantidade} lembrete(s) de vencimento enviado(s).", enviados);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                _logger.LogError("Falha ao conferir os lembretes de vencimento: {Erro}", ex.GetType().Name);
            }
        }
    }
}
